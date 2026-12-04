import { createContext, useContext } from 'react'

export type Lang = 'en' | 'vi'

const vi: Record<string, string> = {
  Dashboard: 'Tổng quan',
  'Quiz Management': 'Quản lý Quiz',
  'Ads Management': 'Quản lý quảng cáo',
  'Digital Edition': 'Digital Edition',
  Account: 'Tài khoản',
  Banner: 'Banner',
  Games: 'Trò chơi',
  Transactions: 'Giao dịch',
  'Collect Token': 'Thu thập token',
  Balance: 'Số dư',
  Configurations: 'Cấu hình',
  Referral: 'Giới thiệu',
  'Top up': 'Nạp tiền',
  Announcements: 'Thông báo',
  Overview: 'Tổng quan',
  Settings: 'Cài đặt',
  'Digital Edition List': 'Danh sách Digital Edition',
  Level: 'Cấp',
  'DE Image': 'Hình DE',
  'Current price': 'Giá hiện tại',
  'Previous price': 'Giá trước',
  'Basic daily rewards': 'Thưởng cơ bản/ngày',
  'Tier applied': 'Tier áp dụng',
  Discount: 'Giảm giá',
  Date: 'Ngày',
  History: 'Lịch sử',
  Time: 'Thời gian',
  'Latest price update': 'Cập nhật giá gần nhất',
  Close: 'Đóng',
  'Digital Edition Configuration': 'Cấu hình Digital Edition',
  'Mutiple Edit': 'Sửa hàng loạt',
  'Single Edit': 'Sửa đơn lẻ',
  Price: 'Giá',
  'DE image': 'Hình DE',
  'Referral tier apply': 'Tier giới thiệu áp dụng',
  Cancel: 'Huỷ',
  Update: 'Cập nhật',
  'X2 Price': 'Giá X2',
  'This Edit will update prices for all 10 DE levels on the App immediately':
    'Thao tác này sẽ cập nhật giá cho cả 10 cấp DE trên App ngay lập tức',
  'This Edit will update new stats for this particular DE on the App immediately':
    'Thao tác này sẽ cập nhật chỉ số mới cho DE này trên App ngay lập tức',
  'Uploaded successfully': 'Cập nhật thành công',
  'Update failed. Please try again': 'Cập nhật thất bại. Vui lòng thử lại',
  'No changes to update': 'Không có thay đổi nào',
  Logout: 'Đăng xuất',
  'Reset demo data': 'Khôi phục dữ liệu demo',
  'Demo data has been reset': 'Đã khôi phục dữ liệu demo',
  'This demo only covers Digital Edition': 'Bản demo này chỉ có Digital Edition',
  'Change image': 'Đổi hình',
  'Reset image': 'Hình gốc',
  Round: 'Vòng',
  'Fixed price': 'Giá cố định',
  Current: 'Hiện tại',
  'Next update': 'Lần cập nhật tới',
  'Starts in': 'Bắt đầu sau',
  'Not scheduled': 'Chưa lên lịch',
  'Current round': 'Vòng hiện tại',
  'Next round': 'Vòng tiếp theo',
  'Kickoff time': 'Thời gian bắt đầu',
  'Round {n} (X{m} Original price)': 'Vòng {n} (X{m} giá gốc)',
  'X{n} Original Price': 'X{n} giá gốc',
  'Select date': 'Chọn ngày',
  'Select date (UTC)': 'Chọn ngày (UTC)',
  'Start date': 'Ngày bắt đầu',
  Countdown: 'Đếm ngược',
  '30 days': '30 ngày',
  Days: 'Ngày',
  'Single edit': 'Sửa đơn lẻ',
  Scheduled: 'Đã lên lịch',
  'Round {n} is now live': 'Vòng {n} đã bắt đầu áp dụng',
  'No round is scheduled': 'Chưa có vòng nào được lên lịch',
  'Countdown ends in 5 seconds': 'Đếm ngược sẽ kết thúc sau 5 giây',
  'Skip countdown (demo)': 'Bỏ qua đếm ngược (demo)',
  Sun: 'CN',
  Mon: 'T2',
  Tue: 'T3',
  Wed: 'T4',
  Thu: 'T5',
  Fri: 'T6',
  Sat: 'T7',
}

const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

export function roundLabel(n: number, lang: Lang) {
  return lang === 'vi' ? `Vòng ${n}` : `${ordinal(n)} Round`
}

export const LangCtx = createContext<Lang>('en')

export function useT() {
  const lang = useContext(LangCtx)
  return (s: string) => (lang === 'vi' ? (vi[s] ?? s) : s)
}
