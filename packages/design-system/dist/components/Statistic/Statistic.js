"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Statistic = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
function formatNumber(val, precision, decimalSeparator = ',', groupSeparator = '.') {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    let formattedString;
    if (precision !== undefined && precision >= 0) {
        formattedString = absVal.toFixed(precision);
    }
    else {
        formattedString = absVal.toString();
    }
    const parts = formattedString.split('.');
    const intDigits = parts[0] ?? '0';
    const decimalDigits = parts[1];
    // Group thousands
    const withGrouping = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
    return {
        intPart: withGrouping,
        decimalPart: decimalDigits ? `${decimalSeparator}${decimalDigits}` : '',
        isNegative,
    };
}
exports.Statistic = react_1.default.forwardRef(({ title, value, precision, decimalSeparator = ',', groupSeparator = '.', formatter, prefix, suffix, trend, trendValue, trendLabel, extra, loading = false, valueStyle, className, style, ...rest }, ref) => {
    let renderedValue = null;
    if (loading) {
        renderedValue = (0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__skeleton", "aria-hidden": "true" });
    }
    else if (formatter && value !== undefined && value !== null) {
        renderedValue = ((0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__value", style: valueStyle, children: formatter(value) }));
    }
    else if (typeof value === 'number') {
        const { intPart, decimalPart, isNegative } = formatNumber(value, precision, decimalSeparator, groupSeparator);
        renderedValue = ((0, jsx_runtime_1.jsxs)("span", { className: "ds-statistic__value", style: valueStyle, children: [isNegative && '-', (0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__value-int", children: intPart }), decimalPart && ((0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__value-decimal", children: decimalPart }))] }));
    }
    else if (typeof value === 'string' && value.length > 0) {
        renderedValue = ((0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__value", style: valueStyle, children: value }));
    }
    const rootClasses = ['ds-statistic', className].filter(Boolean).join(' ');
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: rootClasses, style: style, ...rest, children: [title && (0, jsx_runtime_1.jsx)("div", { className: "ds-statistic__title", children: title }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-statistic__content", children: [prefix && (0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__prefix", children: prefix }), renderedValue, suffix && (0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__suffix", children: suffix })] }), (trend || trendValue || trendLabel) && ((0, jsx_runtime_1.jsxs)("div", { className: `ds-statistic__trend ${trend ? `ds-statistic__trend--${trend}` : ''}`, children: [trend && ((0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__trend-indicator", children: trend === 'up' ? ((0, jsx_runtime_1.jsx)("svg", { className: "ds-statistic__trend-icon", viewBox: "0 0 16 16", "aria-label": "T\u0103ng", role: "img", children: (0, jsx_runtime_1.jsx)("path", { d: "M8 12V4M8 4L4 8M8 4L12 8", strokeLinecap: "round", strokeLinejoin: "round" }) })) : ((0, jsx_runtime_1.jsx)("svg", { className: "ds-statistic__trend-icon", viewBox: "0 0 16 16", "aria-label": "Gi\u1EA3m", role: "img", children: (0, jsx_runtime_1.jsx)("path", { d: "M8 4V12M8 12L4 8M8 12L12 8", strokeLinecap: "round", strokeLinejoin: "round" }) })) })), trendValue && ((0, jsx_runtime_1.jsx)("strong", { className: "ds-statistic__trend-value", children: trendValue })), trendLabel && ((0, jsx_runtime_1.jsx)("span", { className: "ds-statistic__trend-label", children: trendLabel }))] })), extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-statistic__extra", children: extra })] }));
});
exports.Statistic.displayName = 'Statistic';
//# sourceMappingURL=Statistic.js.map