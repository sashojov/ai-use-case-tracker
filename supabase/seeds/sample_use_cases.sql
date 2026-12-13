-- Sample use cases for the demo. Run in the Supabase SQL Editor after the
-- migrations. Needs the users user01..user05@example.com.
-- Safe to run twice: a title the author already has is skipped.
-- The SQL Editor is not limited by the use-case guard, so status and
-- manager_comment can be set here.

with sample (email, title, problem, ai_tool, department, hours, status, manager_comment, days_ago) as (
  values
    ('user01@example.com', 'Generate unit tests for new code',
      'Writing tests by hand is slow and often skipped. Copilot proposes test cases that I review and complete.',
      'Copilot', 'Engineering', 3.5, 'In use', 'Good practice. Keep reviewing every test before merging.', 20),
    ('user01@example.com', 'Explain errors in server logs',
      'Finding the cause of an error in long logs takes time. Claude points to the likely cause and what to check.',
      'Claude', 'Engineering', 2, 'Testing', 'Remove customer data from logs before pasting them.', 18),
    ('user02@example.com', 'Prepare for customer calls',
      'Collecting notes about a customer before a call is repetitive. ChatGPT turns our notes into a one page brief.',
      'ChatGPT', 'Sales', 2.5, 'In use', 'Useful. Share the prompt with the team.', 16),
    ('user02@example.com', 'Automatic discount approvals',
      'Discount requests wait for approval. An AI model would approve or refuse them on its own.',
      'Other', 'Sales', 1, 'Rejected', 'Pricing decisions must stay with a person.', 15),
    ('user03@example.com', 'First drafts of social media posts',
      'Writing posts for each channel takes hours. ChatGPT drafts versions that I edit before publishing.',
      'ChatGPT', 'Marketing', 5, 'In use', 'Check facts and brand tone before publishing.', 13),
    ('user03@example.com', 'Translate marketing material',
      'Translating brochures delays campaigns. Gemini makes a first translation that a colleague proofreads.',
      'Gemini', 'Marketing', 3, 'Testing', null, 11),
    ('user04@example.com', 'Write clear job descriptions',
      'Job descriptions are inconsistent between teams. Claude rewrites them in one structure and neutral language.',
      'Claude', 'HR', 1.5, 'In use', 'Approved. HR makes the final edit.', 9),
    ('user04@example.com', 'Answer common policy questions',
      'HR answers the same questions about leave many times. A chat assistant would answer from our policy documents.',
      'Other', 'HR', 4, 'Idea', null, 7),
    ('user05@example.com', 'Explain budget differences',
      'Explaining monthly differences between budget and actuals is manual. Copilot in Excel suggests the main reasons.',
      'Copilot', 'Finance', 2, 'In use', 'Verify the figures against the ledger.', 5),
    ('user05@example.com', 'Extract data from supplier invoices',
      'Typing invoice data into spreadsheets is slow and error prone. Gemini reads the invoice and lists the fields.',
      'Gemini', 'Finance', 6, 'Idea', null, 3)
)
insert into public.use_cases
  (user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at)
select
  u.id, s.title, s.problem, s.ai_tool, d.id, s.hours, s.status, s.manager_comment,
  now() - make_interval(days => s.days_ago),
  now() - make_interval(days => s.days_ago)
from sample s
join auth.users u on lower(u.email) = s.email
join public.departments d on d.name = s.department
where not exists (
  select 1 from public.use_cases c where c.user_id = u.id and c.title = s.title
)
returning title, status;
