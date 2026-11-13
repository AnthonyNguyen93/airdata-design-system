import * as React from 'react';
import { InputNumberProps } from './InputNumber.types';
export declare function addStep(val: number, stepVal: number, precision?: number): number;
/**
 * Làm tròn giá trị theo precision và đảm bảo không bao giờ vượt biên [min, max].
 *
 * Chính sách ưu tiên (Precedence & Safety Policy):
 * 1. Bất biến khoảng [min, max] là ưu tiên an toàn cao nhất (Safety / Range Invariant):
 *    Kết quả cuối cùng luôn tuân thủ min <= finalValue <= max (khi min <= max).
 * 2. Trường hợp chuẩn (kMin <= kMax):
 *    Khoảng [min, max] có thể biểu diễn ít nhất một bội số của 10^(-precision).
 *    - Giá trị được làm tròn tới bội số lưới precision gần nhất.
 *    - Nếu phép làm tròn vượt quá max, kết quả được kẹp về giá trị lưới lớn nhất <= max.
 *    - Nếu phép làm tròn nhỏ hơn min, kết quả được kẹp về giá trị lưới nhỏ nhất >= min.
 * 3. Trường hợp xung đột cấu hình (Configuration Conflict - kMin > kMax):
 *    Khoảng [min, max] quá hẹp, không chứa bất kỳ số nào có đúng `precision` chữ số thập phân
 *    (ví dụ: min = 1.02, max = 1.08 với precision = 1: không có số nào dạng x.x trong khoảng này).
 *    - Chính sách: Bất biến [min, max] được bảo toàn tuyệt đối. Giá trị được kẹp trong [min, max]
 *      (giữ nguyên giá trị biên thực tế min hoặc max).
 *    - Tuyệt đối không làm tròn ra 1.0 hoặc 1.1 vì sẽ vi phạm an toàn khoảng giá trị.
 */
export declare function formatValueWithPrecisionAndBounds(val: number, precision?: number, min?: number, max?: number): number;
export declare const InputNumber: React.ForwardRefExoticComponent<InputNumberProps & React.RefAttributes<HTMLInputElement>>;
//# sourceMappingURL=InputNumber.d.ts.map