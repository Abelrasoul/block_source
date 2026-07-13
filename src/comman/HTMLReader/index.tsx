import Colors from '@/themes/colors';
import { I18nManager, PixelRatio } from 'react-native';
import { WebView } from "react-native-webview";

const HTMLReader = ({ content }: { content: string }) => {
  const fontSize = 16 * PixelRatio.getFontScale();
  const isRTL = I18nManager.isRTL;

  return (
    <WebView
      style={{ flex: 1, width: '100%' }}
      javaScriptEnabled={false}
      setSupportMultipleWindows={false}
      originWhitelist={['*']}
      scrollEnabled={true}
      nestedScrollEnabled
      overScrollMode="always"
      androidLayerType="hardware"
      source={{
        html: `
      <!doctype html>
      <html lang="${isRTL ? 'ar' : 'en'}" dir="${isRTL ? 'rtl' : 'ltr'}">
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
          <style>
         body {
  margin: 0;
  padding: 0 16px 24px;
  color: ${Colors.textDarkGray};
  font-family: 'Azer_Regular', -apple-system, Roboto, Arial, sans-serif;
  font-size: ${fontSize}px;
  line-height: 1.8;
  text-align: ${isRTL ? 'right' : 'left'}; // 
}
            * {
              font-family: 'Azer_Regular', -apple-system, Roboto, Arial, sans-serif !important;
            }
            h1, h2, h3 {
              font-weight: 700;
              margin: 16px 0 8px;
            }
            p, li {
              margin: 8px 0;
            }
            a {
              color: ${Colors.blue};
              text-decoration: underline;
            }
          </style>
        </head>
        <body>${content || ''}</body>
      </html>
    `,
      }}
    />
  );
};

export default HTMLReader;
