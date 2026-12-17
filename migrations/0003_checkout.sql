-- Apply after 0002. No data is reinterpreted at the new decimal scale.
CREATE TABLE checkout_orders (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
  plan TEXT NOT NULL CHECK(plan IN ('starter','pro')), asset TEXT NOT NULL,
  wallet TEXT NOT NULL, recipient TEXT NOT NULL, units TEXT NOT NULL, amount TEXT NOT NULL,
  nonce TEXT NOT NULL UNIQUE, created INTEGER NOT NULL, expires INTEGER NOT NULL,
  proof TEXT, start_block INTEGER, start_hash TEXT, opened INTEGER,
  status TEXT NOT NULL CHECK(status IN ('challenge','waiting','detected','confirming','confirmed','expired','review')),
  reason TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL
);
-- Never recycle a sender across orders. A late transfer has no order reference.
CREATE UNIQUE INDEX checkout_wallet ON checkout_orders(asset,wallet) WHERE proof IS NOT NULL;
CREATE UNIQUE INDEX checkout_active ON checkout_orders(user_id)
  WHERE status IN ('challenge','waiting','detected','confirming');
CREATE INDEX checkout_deadline ON checkout_orders(asset,status,expires);
CREATE TABLE checkout_events (
  asset TEXT NOT NULL, tx TEXT NOT NULL, idx INTEGER NOT NULL,
  sender TEXT NOT NULL, recipient TEXT NOT NULL, units TEXT NOT NULL, amount TEXT NOT NULL,
  height INTEGER NOT NULL, block_hash TEXT NOT NULL, included INTEGER NOT NULL,
  order_id TEXT REFERENCES checkout_orders(id), status TEXT NOT NULL,
  reason TEXT NOT NULL, observed INTEGER NOT NULL, updated INTEGER NOT NULL,
  PRIMARY KEY(asset,tx,idx)
);
CREATE INDEX checkout_matches ON checkout_events(order_id);
CREATE INDEX checkout_provisional ON checkout_events(asset,status,height);
CREATE TABLE checkout_cursor (
  asset TEXT PRIMARY KEY, height INTEGER NOT NULL, hash TEXT NOT NULL,
  through_time INTEGER NOT NULL, evidence TEXT NOT NULL
);
CREATE TABLE checkout_history (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL, status TEXT NOT NULL, reason TEXT NOT NULL, at INTEGER NOT NULL
);
CREATE TRIGGER order_created AFTER INSERT ON checkout_orders BEGIN
  INSERT INTO checkout_history(ref,status,reason,at) VALUES(NEW.id,NEW.status,NEW.reason,NEW.updated);
END;
CREATE TRIGGER order_changed AFTER UPDATE OF status ON checkout_orders WHEN NEW.status<>OLD.status BEGIN
  INSERT INTO checkout_history(ref,status,reason,at) VALUES(NEW.id,NEW.status,NEW.reason,NEW.updated);
END;
CREATE TRIGGER event_seen AFTER INSERT ON checkout_events BEGIN
  INSERT INTO checkout_history(ref,status,reason,at) VALUES(NEW.asset||'/'||NEW.tx||'/'||NEW.idx,NEW.status,NEW.reason,NEW.updated);
END;
CREATE TRIGGER event_changed AFTER UPDATE OF status ON checkout_events WHEN NEW.status<>OLD.status BEGIN
  INSERT INTO checkout_history(ref,status,reason,at) VALUES(NEW.asset||'/'||NEW.tx||'/'||NEW.idx,NEW.status,NEW.reason,NEW.updated);
END;

CREATE TABLE checkout_credits (
  order_id TEXT PRIMARY KEY REFERENCES checkout_orders(id),
  chain INTEGER NOT NULL, tx TEXT NOT NULL, credited INTEGER NOT NULL, UNIQUE(chain,tx)
);
CREATE INDEX payments_normalized ON payments(lower(tx_hash));
CREATE TABLE checkout_outbox (
  order_id TEXT PRIMARY KEY REFERENCES checkout_credits(order_id), attempts INTEGER NOT NULL DEFAULT 0,
  retry INTEGER NOT NULL, sent INTEGER
);
CREATE INDEX receipt_due ON checkout_outbox(retry) WHERE sent IS NULL;
-- One SQLite statement commits the claim, entitlement, ledger and receipt together.
-- The internal confirmed-payment callback for Invoice Chaser is this trigger.
CREATE TRIGGER invoice_chaser_paid AFTER INSERT ON checkout_credits BEGIN
  SELECT CASE WHEN EXISTS(SELECT 1 FROM payments WHERE lower(tx_hash)=NEW.tx)
    THEN RAISE(ABORT,'legacy payment') END;
  INSERT INTO payments(id,user_id,plan,amount_usdt,tx_hash,from_address,status,created_at)
    SELECT id,user_id,plan,amount,NEW.tx,wallet,'confirmed',strftime('%Y-%m-%dT%H:%M:%fZ',NEW.credited,'unixepoch')
    FROM checkout_orders WHERE id=NEW.order_id;
  UPDATE users SET
    plan_until=strftime('%Y-%m-%dT%H:%M:%fZ',
      CASE WHEN plan=(SELECT plan FROM checkout_orders WHERE id=NEW.order_id)
          AND unixepoch(plan_until)>NEW.credited THEN plan_until
        ELSE datetime(NEW.credited,'unixepoch') END,'+30 days'),
    plan=(SELECT plan FROM checkout_orders WHERE id=NEW.order_id)
    WHERE id=(SELECT user_id FROM checkout_orders WHERE id=NEW.order_id);
  UPDATE checkout_orders SET status='confirmed',updated=NEW.credited WHERE id=NEW.order_id;
  UPDATE checkout_events SET status='confirmed',updated=NEW.credited WHERE order_id=NEW.order_id AND tx=NEW.tx;
  INSERT INTO checkout_outbox(order_id,retry) VALUES(NEW.order_id,NEW.credited);
END;
