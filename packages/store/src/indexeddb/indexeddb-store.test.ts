import 'fake-indexeddb/auto';
import { describeStoreContract } from '../testing/store-contract';
import { createIndexedDbStore } from './indexeddb-store';

let counter = 0;
describeStoreContract('indexeddb', () => createIndexedDbStore(`test-${(counter += 1)}`));
