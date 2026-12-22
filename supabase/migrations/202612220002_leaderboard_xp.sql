-- XP lưu sẵn thành cột để bảng xếp hạng không phải tải và tính lại
-- payload tiến độ của mọi tài khoản trong mỗi lần mở.
alter table public.student_progress
  add column if not exists xp integer not null default 0;

create index if not exists student_progress_xp_idx
  on public.student_progress (xp desc);

-- Điền XP cho dữ liệu cũ bằng đúng công thức của app:
-- bài hoàn thành × 12 + câu đúng × 6 + vùng hoàn thành × 20.
update public.student_progress set xp =
  coalesce(jsonb_array_length(payload -> 'completedLessons'), 0) * 12
  + coalesce((
      select sum(coalesce((attempt ->> 'correct')::integer, 0))
      from jsonb_array_elements(coalesce(payload -> 'attempts', '[]'::jsonb)) as attempt
    ), 0) * 6
  + (
      (case when payload -> 'completedLessons' @> '[1,2,4]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[6,7]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[9]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[11,12,13]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[15,16]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[18,19]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[20,21,23,24,26,27]'::jsonb then 20 else 0 end)
      + (case when payload -> 'completedLessons' @> '[30,31]'::jsonb then 20 else 0 end)
    );
