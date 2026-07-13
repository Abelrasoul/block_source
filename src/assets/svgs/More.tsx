import Colors from "@/themes/colors";
import * as React from "react";
import type { SvgProps } from "react-native-svg";
import Svg, { Path } from "react-native-svg";

interface Props extends SvgProps {
  focused?: boolean;
}

const SvgMore = (props: Props) => {
  const { focused } = props;

  return (
    <Svg
      width={25}
      height={24}
      fill="none"
      {...props}
    >
      <Path
        fill={ focused ? Colors.secondary : Colors.background }
        d="M6.75 11a5.25 5.25 0 1 1 0-10.5 5.25 5.25 0 0 1 0 10.5M6.75 23.5a5.25 5.25 0 1 1 0-10.5 5.25 5.25 0 0 1 0 10.5M13.5 5.75a5.25 5.25 0 1 0 10.5 0 5.25 5.25 0 0 0-10.5 0M18.75 23.5a5.25 5.25 0 1 1 0-10.5 5.25 5.25 0 0 1 0 10.5"
      />
      <Path
        fill={ focused ? Colors.secondary : Colors.textDarkGray }
        fillOpacity={0.8}
        fillRule="evenodd"
        d="M6.75 10.75a4.75 4.75 0 1 1 0-9.5 4.75 4.75 0 0 1 0 9.5M3.5 6A3.25 3.25 0 1 0 10 6a3.25 3.25 0 0 0-6.5 0M6.75 22.75a4.75 4.75 0 1 1 0-9.5 4.75 4.75 0 0 1 0 9.5M3.5 18a3.25 3.25 0 1 0 6.5 0 3.25 3.25 0 0 0-6.5 0M14 6a4.75 4.75 0 1 0 9.5 0A4.75 4.75 0 0 0 14 6m4.75 3.25a3.25 3.25 0 1 1 0-6.5 3.25 3.25 0 0 1 0 6.5M18.75 22.75a4.75 4.75 0 1 1 0-9.5 4.75 4.75 0 0 1 0 9.5M15.5 18a3.25 3.25 0 1 0 6.5 0 3.25 3.25 0 0 0-6.5 0"
        clipRule="evenodd"
      />
    </Svg>
  )
};
export default SvgMore;
