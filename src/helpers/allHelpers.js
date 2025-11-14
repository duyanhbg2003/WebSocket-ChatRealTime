module.exports = {
    // so sánh tin nhắn bản thân bên phải, ng khác bên trái
    ifCond: function (v1, v2, options) {
        return String(v1) === String(v2) ? options.fn(this) : options.inverse(this);
    },

    // format giờ 24h: phút, không giây
    formatDateTime: function (date) {
        if (!date) return '';
        const d = new Date(date);
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`; // HH:MM
    },
    // help dành cho hiện image
    eq: (a, b) => a === b

}
