// Files in the private "mfm-products" storage bucket. The access function signs these.
export const BUCKET = "mfm-products";

export const EBOOK = { title: "The FLIP Method - eBook", path: "ebook/The-FLIP-Method-Larry-Beacham.pdf" };

// Clean student clone master (2026-12-18): 103 pages, ZERO QR codes and ZERO
// printed URLs (callouts keep the Scan text; generic "Scan the code..." line).
// 18 blank QR squares (69.4pt, x=71.2-140.6) sit left of the Scan callouts on
// PDF pages 6,10,15,20,25,29,34,40,52,58,63,68,74,78,82,87,91,92 for the
// student's own RYU-link QR. MEMBER-ONLY setup asset: signed only in the
// member_library action. Book buyers and the member personal copy keep
// Larry's QR edition (EBOOK above) — never deliver the clean master to buyers.
export const CLONE_MASTER_EBOOK = {
  title: "The FLIP Method — clean master for your setup (no QR codes)",
  path: "clone-master/The-FLIP-Method-CLEAN-NO-QR.pdf",
  pages: 103,
  qr_slots: 18,
};

export const AUDIOBOOK_FULL = { title: "The FLIP Method - Audiobook", path: "audiobook/The-FLIP-Method-Audiobook.m4b", size_mb: 48 };

export const CHAPTERS: { n: number; title: string; seconds: number; path: string }[] = [
  {
    "n": 1,
    "title": "Important: Please Read",
    "seconds": 76,
    "path": "audiobook/chapters/01-important-please-read.mp3"
  },
  {
    "n": 2,
    "title": "Welcome: Why I Wrote This Book",
    "seconds": 193,
    "path": "audiobook/chapters/02-welcome-why-i-wrote-this-book.mp3"
  },
  {
    "n": 3,
    "title": "Introduction: What Nobody Walked You Through",
    "seconds": 314,
    "path": "audiobook/chapters/03-introduction-what-nobody-walked-you-through.mp3"
  },
  {
    "n": 4,
    "title": "Chapter 1: Why Homeowners Feel Stuck",
    "seconds": 373,
    "path": "audiobook/chapters/04-chapter-one-why-homeowners-feel-stuck.mp3"
  },
  {
    "n": 5,
    "title": "Chapter 2: The Page Most People Skip",
    "seconds": 341,
    "path": "audiobook/chapters/05-chapter-two-the-page-most-people-skip.mp3"
  },
  {
    "n": 6,
    "title": "Chapter 3: How the Payment Schedule Really Works",
    "seconds": 311,
    "path": "audiobook/chapters/06-chapter-three-how-the-payment-schedule-really-works.mp3"
  },
  {
    "n": 7,
    "title": "Chapter 4: The Mortgage Mindset",
    "seconds": 339,
    "path": "audiobook/chapters/07-chapter-four-the-mortgage-mindset.mp3"
  },
  {
    "n": 8,
    "title": "Chapter 5: The Interest Rate Mindset",
    "seconds": 341,
    "path": "audiobook/chapters/08-chapter-five-the-interest-rate-mindset.mp3"
  },
  {
    "n": 9,
    "title": "Chapter 6: The Usual Ways Out, and How Far They Go",
    "seconds": 481,
    "path": "audiobook/chapters/09-chapter-six-the-usual-ways-out-and-how-far-they-go.mp3"
  },
  {
    "n": 10,
    "title": "Chapter 7: The Tool Most Homeowners Never Hear Explained",
    "seconds": 1016,
    "path": "audiobook/chapters/10-chapter-seven-the-tool-most-homeowners-never-hear-explained.mp3"
  },
  {
    "n": 11,
    "title": "Chapter 8: Why Your Paycheck Timing Matters",
    "seconds": 1150,
    "path": "audiobook/chapters/11-chapter-eight-why-your-paycheck-timing-matters.mp3"
  },
  {
    "n": 12,
    "title": "Chapter 9: The Skeptic's Question",
    "seconds": 308,
    "path": "audiobook/chapters/12-chapter-nine-the-skeptic-s-question.mp3"
  },
  {
    "n": 13,
    "title": "Chapter 10: Variable Rates and Freezes, Honestly",
    "seconds": 630,
    "path": "audiobook/chapters/13-chapter-ten-variable-rates-and-freezes-honestly.mp3"
  },
  {
    "n": 14,
    "title": "Chapter 11: Your Top Questions, Answered",
    "seconds": 540,
    "path": "audiobook/chapters/14-chapter-eleven-your-top-questions-answered.mp3"
  },
  {
    "n": 15,
    "title": "Chapter 12: Who This Fits, and Who It Doesn't",
    "seconds": 453,
    "path": "audiobook/chapters/15-chapter-twelve-who-this-fits-and-who-it-doesn-t.mp3"
  },
  {
    "n": 16,
    "title": "Chapter 13: The Kitchen Table Conversation",
    "seconds": 311,
    "path": "audiobook/chapters/16-chapter-thirteen-the-kitchen-table-conversation.mp3"
  },
  {
    "n": 17,
    "title": "Chapter 14: Implement It the Right Way",
    "seconds": 481,
    "path": "audiobook/chapters/17-chapter-fourteen-implement-it-the-right-way.mp3"
  },
  {
    "n": 18,
    "title": "Chapter 15: Pay It Off Faster Than Expected",
    "seconds": 712,
    "path": "audiobook/chapters/18-chapter-fifteen-pay-it-off-faster-than-expected.mp3"
  },
  {
    "n": 19,
    "title": "Appendix A: Find Your Interest Line: Your Loan Worksheet",
    "seconds": 393,
    "path": "audiobook/chapters/19-appendix-a-find-your-interest-line-your-loan-worksheet.mp3"
  },
  {
    "n": 20,
    "title": "Appendix B: Questions to Ask a Lender",
    "seconds": 68,
    "path": "audiobook/chapters/20-appendix-b-questions-to-ask-a-lender-about-a-heloc.mp3"
  },
  {
    "n": 21,
    "title": "About the Author",
    "seconds": 53,
    "path": "audiobook/chapters/21-about-the-author.mp3"
  }
];

// Course v2 (Dec 15 2026): 11 lessons, each with a one-page worksheet. v1 files stay at course/lesson-NN.mp4.
export const LESSONS: { n: number; title: string; goes_with: string; path: string; sheet: string }[] = [
  {
    "n": 1,
    "title": "Why So Many Homeowners Feel Stuck",
    "goes_with": "Introduction and Chapter 1",
    "path": "course/v2/lesson-01.mp4",
    "sheet": "course/v2/worksheets/lesson-01-worksheet.pdf"
  },
  {
    "n": 2,
    "title": "The Page Most People Skip",
    "goes_with": "Chapters 2 and 3",
    "path": "course/v2/lesson-02.mp4",
    "sheet": "course/v2/worksheets/lesson-02-worksheet.pdf"
  },
  {
    "n": 3,
    "title": "Two Mindsets That Keep People Stuck",
    "goes_with": "Chapters 4 and 5",
    "path": "course/v2/lesson-03.mp4",
    "sheet": "course/v2/worksheets/lesson-03-worksheet.pdf"
  },
  {
    "n": 4,
    "title": "The Usual Ways Out, and How Far They Go",
    "goes_with": "Chapter 6",
    "path": "course/v2/lesson-04.mp4",
    "sheet": "course/v2/worksheets/lesson-04-worksheet.pdf"
  },
  {
    "n": 5,
    "title": "The Tool Most Homeowners Never Hear Explained",
    "goes_with": "Chapter 7",
    "path": "course/v2/lesson-05.mp4",
    "sheet": "course/v2/worksheets/lesson-05-worksheet.pdf"
  },
  {
    "n": 6,
    "title": "Why Your Paycheck Timing Matters",
    "goes_with": "Chapter 8",
    "path": "course/v2/lesson-06.mp4",
    "sheet": "course/v2/worksheets/lesson-06-worksheet.pdf"
  },
  {
    "n": 7,
    "title": "The Skeptic's Question",
    "goes_with": "Chapter 9",
    "path": "course/v2/lesson-07.mp4",
    "sheet": "course/v2/worksheets/lesson-07-worksheet.pdf"
  },
  {
    "n": 8,
    "title": "Variable Rates and Freezes, Honestly",
    "goes_with": "Chapter 10",
    "path": "course/v2/lesson-08.mp4",
    "sheet": "course/v2/worksheets/lesson-08-worksheet.pdf"
  },
  {
    "n": 9,
    "title": "Your Top Questions, Answered",
    "goes_with": "Chapter 11",
    "path": "course/v2/lesson-09.mp4",
    "sheet": "course/v2/worksheets/lesson-09-worksheet.pdf"
  },
  {
    "n": 10,
    "title": "Who This Fits, and Who It Doesn't",
    "goes_with": "Chapter 12",
    "path": "course/v2/lesson-10.mp4",
    "sheet": "course/v2/worksheets/lesson-10-worksheet.pdf"
  },
  {
    "n": 11,
    "title": "Your Next Steps",
    "goes_with": "Chapters 13 to 15",
    "path": "course/v2/lesson-11.mp4",
    "sheet": "course/v2/worksheets/lesson-11-worksheet.pdf"
  }
];