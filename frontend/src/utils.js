export function formatPrice(num) {
    if (num == null) return '\u2014';
    const lakhs = num;
    const whole = Math.floor(lakhs);
    const decimal = Math.round((lakhs - whole) * 100);
    const formattedWhole = whole.toLocaleString('en-IN');
    return decimal > 0
        ? formattedWhole + '.' + decimal.toString().padStart(2, '0')
        : formattedWhole;
}

