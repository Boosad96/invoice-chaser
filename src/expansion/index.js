import {trades} from './trades.js';
import {quotes} from './quotes.js';
import {financeTools} from './finance.js';
import {business} from './business.js';
export const additions=[...business,...quotes,...financeTools,...trades];
export const expandedRoutes=new Map(additions.map(t=>[t.path,t]));
