/**
 * Airdata Design System — Demo Screens Scenarios Data
 * Exactly synchronized with `packages/design-system/figma/screens/scenarios.json`
 */

export interface BookingRow {
  id: string;
  code: string;
  passengerItinerary: string;
  departure: string;
  departureDate: string; // dd/MM/yyyy for filtering
  status: 'Đã xuất vé' | 'Chờ xuất vé' | 'Đã hủy';
  amount: string;
  disabled?: boolean;
}

export interface AccountingRow {
  id: string;
  invoiceNumber: string;
  customerDescription: string;
  dueDate: string;
  accountingDate: string; // dd/MM/yyyy for filtering
  status: 'Đã thanh toán' | 'Quá hạn' | 'Chưa thanh toán';
  balanceDue: string;
  disabled?: boolean;
}

export const BOOKING_SCENARIO = {
  key: 'booking',
  title: 'Quản lý đặt chỗ & vé máy bay',
  subtitle: 'Airdata · Điều hành vé · Dữ liệu mẫu, không kết nối hệ thống đặt chỗ',
  searchLabel: 'Mã đặt chỗ / hành khách',
  defaultSearchValue: 'AD26HN · Nguyễn Thị Minh Anh',
  dateLabel: 'Ngày khởi hành',
  defaultDateValue: '06/11/2026',
  primaryAction: 'Tạo đặt chỗ',
  summary: '4 đặt chỗ · 2 đã xuất vé · 1 chờ xuất vé · 1 đã hủy',
  limitations: 'Tìm kiếm, lọc, xuất vé, sắp xếp và phân trang là thiết kế; chưa có API đặt chỗ. Calendar chọn ngày thực tế với DatePicker.',
  rows: [
    {
      id: 'row-1',
      code: 'AD26HN',
      passengerItinerary: 'Nguyễn Thị Minh Anh · HAN → SGN · VN 216',
      departure: '06/11 · 08:30',
      departureDate: '06/11/2026',
      status: 'Đã xuất vé',
      amount: '2.450.000 ₫',
    },
    {
      id: 'row-2',
      code: 'AD26DN',
      passengerItinerary: 'Trần Hoàng Long · HAN → DAD · VJ 503',
      departure: '06/11 · 09:15',
      departureDate: '06/11/2026',
      status: 'Đã xuất vé',
      amount: '1.280.000 ₫',
    },
    {
      id: 'row-3',
      code: 'AD26PQ',
      passengerItinerary: 'Công ty TNHH Dịch vụ Du lịch và Thương mại Hàng không Việt Nam · HAN → PQC · QH 203',
      departure: '06/11 · 10:45',
      departureDate: '06/11/2026',
      status: 'Chờ xuất vé',
      amount: '1.950.000 ₫',
    },
    {
      id: 'row-4',
      code: 'AD26CX',
      passengerItinerary: 'Lê Quốc Bảo · SGN → CXR · VN 725',
      departure: '06/11 · 12:10',
      departureDate: '06/11/2026',
      status: 'Đã hủy',
      amount: '1.650.000 ₫',
      disabled: true,
    },
  ] as BookingRow[],
};

export const ACCOUNTING_SCENARIO = {
  key: 'accounting',
  title: 'Quản lý hóa đơn & kế toán',
  subtitle: 'Airdata · Công nợ khách hàng · Dữ liệu mẫu, không phát hành hóa đơn thật',
  searchLabel: 'Số hóa đơn / khách hàng',
  defaultSearchValue: 'HD-2026 · Công ty Du lịch Hàng không',
  dateLabel: 'Ngày hạch toán',
  defaultDateValue: '06/11/2026',
  primaryAction: 'Lập hóa đơn',
  secondaryAction: 'Xuất Excel',
  summary: '4 hóa đơn · Đã thu 3.730.000 ₫ · Còn phải thu 3.600.000 ₫',
  limitations: 'Lập hóa đơn, thu tiền, đối soát, tính thuế và xuất dữ liệu là thiết kế; chưa có engine kế toán hoặc tích hợp hóa đơn điện tử.',
  rows: [
    {
      id: 'row-1',
      invoiceNumber: 'HD-00126',
      customerDescription: 'Công ty Du lịch Hàng không · Vé AD26HN',
      dueDate: '06/11/2026',
      accountingDate: '06/11/2026',
      status: 'Đã thanh toán',
      balanceDue: '0 ₫',
    },
    {
      id: 'row-2',
      invoiceNumber: 'HD-00127',
      customerDescription: 'Trần Hoàng Long · Vé AD26DN',
      dueDate: '08/11/2026',
      accountingDate: '06/11/2026',
      status: 'Đã thanh toán',
      balanceDue: '0 ₫',
    },
    {
      id: 'row-3',
      invoiceNumber: 'HD-00128',
      customerDescription: 'Công ty TNHH Dịch vụ Du lịch và Thương mại Hàng không Việt Nam · Đoàn khách tháng 11',
      dueDate: '05/11/2026',
      accountingDate: '06/11/2026',
      status: 'Quá hạn',
      balanceDue: '1.950.000 ₫',
    },
    {
      id: 'row-4',
      invoiceNumber: 'HD-00129',
      customerDescription: 'Công ty Vận tải Quốc tế · Đối soát vé & phí dịch vụ',
      dueDate: '12/11/2026',
      accountingDate: '06/11/2026',
      status: 'Chưa thanh toán',
      balanceDue: '1.650.000 ₫',
    },
  ] as AccountingRow[],
};

