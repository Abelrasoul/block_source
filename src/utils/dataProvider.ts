import {
  Factory1Image,
  Factory2Image,
  Factory3Image,
  Factory4Image,
  IntoOneImage,
  IntoThreeImage,
  IntoTwoImage,
  Product1Image,
  Product2Image,
  Product3Image,
  Product4Image,
  Slider2Image,
  Slider3Image,
  SliderImage,
  User1Image,
  User2Image,
  User3Image,
} from "@/assets";

interface IntroSlider {
  id: number;
  image: any;
  title: string;
  description: string;
}

export const introSliders = (t: (arg: string) => string): IntroSlider[] => {
  return [
    {
      id: 1,
      image: IntoOneImage,
      title: t("intro.title_1"),
      description: t("intro.body_1"),
    },
    {
      id: 2,
      image: IntoTwoImage,
      title: t("intro.title_2"),
      description: t("intro.body_2"),
    },
    {
      id: 3,
      image: IntoThreeImage,
      title: t("intro.title_3"),
      description: t("intro.body_3"),
    },
  ];
};

export const homeBanner = (t: (arg: string) => string) => [
  {
    key: "1",
    image: SliderImage,
    title: t("home.bannerTitle"),
  },
  {
    key: "2",
    image: Slider2Image,
    title: t("home.bannerTitle"),
  },
  {
    key: "3",
    image: Slider3Image,
    title: t("home.bannerTitle"),
  },
];

export const factories = (t: (arg: string) => string) => [
  {
    id: 1,
    name: t("factories.alMaimani"),
    image: Factory1Image,
    distance: 150,
    city: t("cities.tabuk"),
    rate: 4.5,
  },
  {
    id: 2,
    name: t("factories.obaidFactories"),
    image: Factory2Image,
    distance: 250,
    city: t("cities.makkah"),
    rate: 4.0,
  },
  {
    id: 3,
    name: t("factories.alsinaeia"),
    image: Factory3Image,
    distance: 100,
    city: t("cities.riyadh"),
    rate: 5.0,
  },
  {
    id: 4,
    name: t("factories.sonsOfTheNile"),
    image: Factory4Image,
    distance: 400,
    city: t("cities.jeddah"),
    rate: 3.5,
  },
];

export const products = (t: (arg: string) => string) => {
  return [
    {
      id: 1,
      name: t("products.title_1"),
      image: Product1Image,
      price: 24,
      size: "(40 * 20 * 15)",
    },
    {
      id: 2,
      name: t("products.title_2"),
      image: Product2Image,
      price: 30,
      size: "(40 * 20 * 15)",
    },
    {
      id: 4,
      name: t("products.title_3"),
      image: Product3Image,
      price: 24,
      size: "(40 * 20 * 15)",
    },
    {
      id: 4,
      name: t("products.title_4"),
      image: Product4Image,
      price: 24,
      size: "(40 * 20 * 15)",
    },
  ];
};

export const rates = [
  {
    id: 1,
    name: "محمد احمد",
    rate: 3.5,
    image: User1Image,
    time: "منذ ٥ ثواني",
    desc: "مصنع ممتاز وسرعة في التواصل جيدة جدا شكر",
  },
  {
    id: 2,
    name: "عادل ابراهيم",
    rate: 5,
    image: User2Image,
    time: "منذ ٥ ثواني",
    desc: "مصنع ممتاز وسرعة في التواصل جيدة جدا شكر",
  },
  {
    id: 3,
    name: "راشد ابو عبدالله",
    rate: 4,
    image: User3Image,
    time: "منذ ٥ ثواني",
    desc: "مصنع ممتاز وسرعة في التواصل جيدة جدا شكر",
  },
];

export const dummyOrderDetails = {
  providers: [
    {
      id: 1,
      name: "Provider Name",
      business_name: "Business Name",
      logo: "https://ui-avatars.com/api/?name=عروض+1&size=200&background=10b981&color=fff&bold=true&font-size=0.4",
      phone: null,
      is_placeholder: true,
      status: "has_offers",
      offers_count: 1,
      offer: {
        id: 76,
        status: "pending",
        estimated_delivery_days: null,
        details: "Notes ...",
        total_price: 500,
        delivery_fee: 0,
        discount: 0,
        final_price: 500,
        currency: "SAR",
        valid_until: null,
        is_current: true,
        ui_status: "pending",
      },
    },
  ],
};
