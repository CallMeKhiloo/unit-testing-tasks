jest.mock('./paymentService');
jest.mock('./emailService');

const { placeOrder } = require('./orderService');
const { charge } = require('./paymentService');
const { sendOrderConfirmation } = require('./emailService');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('placeOrder', () => {
  test('returns orderId and transactionId on a valid order', async () => {
    charge.mockResolvedValue({ success: true, transactionId: 'txn_test_001' });
    sendOrderConfirmation.mockResolvedValue({ sent: true });

    const result = await placeOrder('user_1', 'buyer@test.com', 50);

    expect(result).toHaveProperty('orderId');
    expect(result.transactionId).toBe('txn_test_001');
  });

  test('calls sendOrderConfirmation with the correct email and transactionId', async () => {
    charge.mockResolvedValue({ success: true, transactionId: 'txn_test_002' });
    sendOrderConfirmation.mockResolvedValue({ sent: true });

    await placeOrder('user_2', 'confirm@test.com', 100);

    expect(sendOrderConfirmation).toHaveBeenCalledWith('confirm@test.com', 'txn_test_002');
  });

  test('throws "Invalid amount" for amount of 0 and never calls charge', async () => {
    await expect(placeOrder('user_3', 'zero@test.com', 0)).rejects.toThrow('Invalid amount');

    expect(charge).not.toHaveBeenCalled();
  });

  test('throws "Payment failed" when charge resolves with success: false and never calls sendOrderConfirmation', async () => {
    charge.mockResolvedValue({ success: false });

    await expect(placeOrder('user_4', 'fail@test.com', 75)).rejects.toThrow('Payment failed');

    expect(sendOrderConfirmation).not.toHaveBeenCalled();
  });
});
