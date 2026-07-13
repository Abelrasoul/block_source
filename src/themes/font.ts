const fonts = {
  Kaff: {
    Kaff_Light: 'Kaff_Light',
    Kaff_Semi_Bold: 'Kaff_Semi_Bold'
  },
  Azer: {
    Azer_Regular: 'Azer_Regular',
    Azer_Bold: 'Azer_Bold',
    Azer_Medium: 'Azer_Medium',
  },
};

const fontSizes: any = {
  h1: {
    fontSize: 24,
    lineHeight: 28,
  },
  h2: {
    fontSize: 22,
    lineHeight: 26,
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
  },
  h4: {
    fontSize: 16,
    lineHeight: 22,
  },
  h5: {
    fontSize: 14,
    lineHeight: 20,
  },
  h6: {
    fontSize: 12,
    lineHeight: 18,
  },
  p1: {
    fontSize: 20,
    lineHeight: 26,
  },
  p2: {
    fontSize: 18,
    lineHeight: 24,
  },
  p3: {
    fontSize: 16,
    lineHeight: 22,
  },
  p4: {
    fontSize: 15,
    lineHeight: 20,
  },
  p5: {
    fontSize: 14,
    lineHeight: 20,
  },
  p6: {
    fontSize: 13,
    lineHeight: 18,
  },
  p7: {
    fontSize: 15,
    lineHeight: 20,
  },
  p8: {
    fontSize: 14,
    lineHeight: 20,
  },
  p9: {
    fontSize: 13,
    lineHeight: 18,
  },
  p10: {
    fontSize: 11,
    lineHeight: 16,
  },
  i1: {
    fontSize: 13,
    lineHeight: 17,
  },
  i2: {
    fontSize: 12,
    lineHeight: 16,
  },
};

const fontFamilyCreator = (char: string, number: number) => {
  let fontFamily = fonts.Azer.Azer_Regular;

  if (char === 'h' && number <= 4) {
    fontFamily = fonts.Kaff.Kaff_Semi_Bold;
  } else if (char === 'h') {
    fontFamily = fonts.Kaff.Kaff_Semi_Bold;
  } else if (char === 'p' && number <= 6) {
    fontFamily = fonts.Azer.Azer_Regular;
  } else if (char === 'i') {
    fontFamily = fonts.Kaff.Kaff_Light;
  }

  return fontFamily;
};

const fontCreator = (type?: string) => {
  if (!type || !fontSizes[type]) {
    return {
      fontFamily: fonts.Azer.Azer_Regular,
      fontSize: 14,
      lineHeight: 16,
      paddingTop: 0,
    };
  }

  const firstChar = type?.charAt(0);
  const lastChars = type?.slice(1);
  const numberType = parseInt(lastChars, 10) || 0;
  const {fontSize, lineHeight} = fontSizes[type];
  const fontFamily = fontFamilyCreator(firstChar, numberType);

  return {fontSize, fontFamily, lineHeight, paddingTop: 0};
};

export { fontCreator, fonts, fontSizes };
