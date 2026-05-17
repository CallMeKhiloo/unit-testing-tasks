jest.mock('./apiClient');

const { fetchWithRetry } = require('./fetchWithRetry');
const { getData } = require('./apiClient');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('fetchWithRetry', () => {
  test('returns data immediately when the first attempt succeeds', async () => {
    getData.mockResolvedValueOnce({ id: 1, name: 'item' });

    const result = await fetchWithRetry('https://api.example.com/data');

    expect(result).toEqual({ id: 1, name: 'item' });
    expect(getData).toHaveBeenCalledTimes(1);
  });

  test('retries once and returns data when the second attempt succeeds', async () => {
    getData
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce({ id: 2, name: 'item' });

    const result = await fetchWithRetry('https://api.example.com/data');

    expect(result).toEqual({ id: 2, name: 'item' });
    expect(getData).toHaveBeenCalledTimes(2);
  });

  test('throws after all 3 attempts fail and getData was called 3 times', async () => {
    getData
      .mockRejectedValueOnce(new Error('timeout'))
      .mockRejectedValueOnce(new Error('timeout'))
      .mockRejectedValueOnce(new Error('timeout'));

    await expect(fetchWithRetry('https://api.example.com/data')).rejects.toThrow(
      'Failed after 3 attempts: timeout'
    );

    expect(getData).toHaveBeenCalledTimes(3);
  });

  test('throws after exactly 1 call when maxRetries is 1 and the attempt fails', async () => {
    getData.mockRejectedValueOnce(new Error('server error'));

    await expect(fetchWithRetry('https://api.example.com/data', 1)).rejects.toThrow(
      'Failed after 1 attempts: server error'
    );

    expect(getData).toHaveBeenCalledTimes(1);
  });
});
