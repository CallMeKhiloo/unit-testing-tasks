const {isValidPassword} = require('./validator');

describe('password validator', () => {
    test('should return true for valid password', () => {
        const result = isValidPassword("Abcdefg1");
        expect(result).toEqual({ valid: true, reason: "" });
    });

    test('test a short password that shoudl return false', () => {
        const result = isValidPassword("Abc1");
        expect(result).toEqual({ valid: false, reason: "Too short (min 8 characters)" });
    });

    test('test a password with only lowercase letters that should return false', () => {
        const result = isValidPassword("ajoisdhjfiohjewiro");
        expect(result).toHaveProperty('valid', false);
        expect(result).toHaveProperty('reason', "Must contain an uppercase letter");
    });

    test('test a password with no numbers that should return false', () => {
        const result = isValidPassword("Abcdefgh");
        expect(result).toHaveProperty('valid', false);
        expect(result).toHaveProperty('reason', "Must contain a number");
    });

    test('test a non-string password that should return false', () => {
        const result = isValidPassword(12345678);
        expect(result).toHaveProperty('valid', false);
        expect(result).toHaveProperty('reason', "Password must be a string");
    });

    test('test a password that will break the function and should return false', () => {
        const result = isValidPassword("");
        expect(result).toHaveProperty('valid', false);
    });

});