import {business} from './business.js';
export const additions=[...business];
export const expandedRoutes=new Map(additions.map(t=>[t.path,t]));
