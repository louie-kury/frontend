export type HomeShare = {
  id: string;
  symptom: string;
  method: string;
  date: string;
  note: string;
  at: string;
};

export type HomeArticle = {
  id: string;
  title: string;
  body: string;
  at: string;
  meta: string;
};

export type HomeFeed = {
  shares: HomeShare[];
  questions: HomeArticle[];
  columns: HomeArticle[];
  shareMessage: string;
  questionMessage: string;
  columnMessage: string;
};
