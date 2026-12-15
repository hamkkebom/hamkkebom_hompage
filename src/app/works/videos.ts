/* 포트폴리오에 공개하는 유튜브 영상. 제목은 유튜브에 공개된 제목을 따른다 (내부 파일명·개인 이름이 들어간 옛 제목은 쓰지 않는다).
   비공개·삭제되어 썸네일·oEmbed 가 404 인 영상은 넣지 않는다 — 아셀케어 홍보송(vfrMwQR4ym0), 꿈꿈송 「오늘의 걸음」(aCY_t5HImIQ).
   고객이 다시 공개하면 이 목록에 되살린다. (src/data/works.ts 의 WORKS_DATA 는 자리표시용 가짜 고객이라 쓰지 않는다) */

export type WorkCategory = "기업홍보" | "구인공고" | "공모전참가송" | "추억송" | "꿈꿈송";

export type Work = {
  /** 유튜브 영상 ID */
  id: string;
  title: string;
  category: WorkCategory;
  client?: string;
  /** 시리즈 이름 (공모전 등) */
  series?: string;
};

export const CATEGORIES: { name: WorkCategory; kind: string; desc: string }[] = [
  { name: "기업홍보", kind: "노래광고영상", desc: "기업과 가게의 이야기를 노래로 만든 홍보 영상" },
  { name: "구인공고", kind: "구인공고영상", desc: "함께 일할 사람을 찾는 마음을 담은 모집 영상" },
  { name: "공모전참가송", kind: "AI 뮤직비디오", desc: "꿈꾸는 아리랑 AI 영상 공모전에 참가한 뮤직비디오" },
  { name: "추억송", kind: "추억송", desc: "소중한 기억을 노래와 영상으로 남긴 추억송" },
  { name: "꿈꿈송", kind: "꿈꿈송", desc: "꿈과 하루를 응원하는 노래 영상" },
];

export const WORKS: Work[] = [
  { id: "P1kKoW6Afp0", title: "주안이네 김치 홍보송", category: "기업홍보", client: "주안이네 김치" },
  { id: "tHzauNGtsqw", title: "다온 국제변리사 홍보송", category: "기업홍보", client: "다온 국제변리사" },
  { id: "0HzCpVP8vvw", title: "에이스인력 홍보송", category: "기업홍보", client: "에이스인력" },
  { id: "h_XBaIOGqN0", title: "AI 영상 프리랜서 모집송", category: "구인공고" },
  { id: "4GCIC9-eLiQ", title: "AI 콘텐츠 우리같이 만들어요", category: "구인공고" },
  { id: "It4FXs2A6cc", title: "졸업은 했는데, 뭐해먹고 살지..?", category: "공모전참가송", series: "꿈꾸는 아리랑" },
  { id: "jme85Dz0zzg", title: "나의 아리랑", category: "공모전참가송", series: "꿈꾸는 아리랑" },
  { id: "rbYmaPUKw00", title: "꿈은 너를 배신하지 않아", category: "공모전참가송", series: "꿈꾸는 아리랑" },
  { id: "mcKKPA3UlSY", title: "어딜가든 펼쳐지는 ocean", category: "추억송" },
  { id: "MmrB8mOAoPE", title: "제주도 여행", category: "추억송" },
  { id: "IqkkIJcCPoc", title: "손 끝에 닿을듯 말듯", category: "추억송" },
  { id: "pt0_br6tw4s", title: "그때가 참 그리워요", category: "추억송" },
  { id: "XpoVcZO3718", title: "하늘빛 꿈", category: "꿈꿈송" },
  { id: "48ant2WGhok", title: "나의 dream", category: "꿈꿈송" },
  { id: "zgIKu3beAXc", title: "괜찮아, 오늘은 나답게", category: "꿈꿈송" },
  { id: "-gKQiJo5MfA", title: "포기는 없어", category: "꿈꿈송" },
  { id: "TJKmrRj9cKg", title: "고3응원송", category: "꿈꿈송" },
];

export const kindOf = (c: WorkCategory) => CATEGORIES.find((x) => x.name === c)!.kind;
