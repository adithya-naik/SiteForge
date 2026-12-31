import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getWebsiteById } from './website.controller.js';
import Website from '../models/website.model.js';

function createResponse() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

const req = { params: { id: 'website-id' }, user: { _id: 'user-id' } };

test('getWebsiteById returns a generic error when the lookup fails', async (t) => {
  const error = new Error('Database lookup failed unexpectedly');
  t.mock.method(Website, 'findOne', async () => { throw error; });
  const log = t.mock.method(console, 'error', () => {});
  const res = createResponse();

  await getWebsiteById(req, res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { message: 'Unable to retrieve website.' });
  assert.equal(log.mock.callCount(), 1);
});

test('getWebsiteById returns an owned website when found', async (t) => {
  const website = { _id: req.params.id, title: 'Example' };
  const findOne = t.mock.method(Website, 'findOne', async () => website);
  const res = createResponse();

  await getWebsiteById(req, res);

  assert.deepEqual(findOne.mock.calls[0].arguments[0], {
    _id: req.params.id,
    user: req.user._id
  });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, website);
});

test('getWebsiteById keeps the existing not-found response', async (t) => {
  t.mock.method(Website, 'findOne', async () => null);
  const res = createResponse();

  await getWebsiteById(req, res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { message: 'Website not found' });
});
