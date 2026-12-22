-- Bảng xếp hạng XP: chỉ học sinh tự bật mới hiện tên công khai.
-- Mặc định tắt; hạng của bản thân luôn xem được khi đã đăng nhập.
alter table public.profiles
  add column if not exists leaderboard_public boolean not null default false;

grant update (leaderboard_public) on public.profiles to authenticated;
