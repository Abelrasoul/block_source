import Colors from "@/themes/colors";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import {
  forwardRef,
  PropsWithChildren,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";

export type AppBottomSheetRef = {
  present: () => void;
  close: () => void;
};

type AppBottomSheetProps = PropsWithChildren<{
  snapPoints?: (string | number)[];
  onChange?: (index: number) => void;
  stackBehavior?: "push" | "replace" | "switch";
}>;

const AppBottomSheetModal = forwardRef<AppBottomSheetRef, AppBottomSheetProps>(
  (
    {
      children,
      snapPoints: snapPointsProp,
      onChange,
      // gorhom's default ('switch') minimizes whatever sheet is already
      // presented when a new one mounts — e.g. opening the city picker from
      // inside the filter sheet would minimize the filter sheet itself,
      // which raced with the picker's own presentation and made it look
      // like the picker closed immediately. 'push' layers the new sheet on
      // top instead, leaving the one underneath untouched.
      stackBehavior = "push",
    },
    ref,
  ) => {
    const bottomSheetModalRef = useRef<BottomSheetModal | null>(null);

    const snapPoints = useMemo(
      () => snapPointsProp ?? ["40%"],
      [snapPointsProp],
    );

    const renderBackdrop = (props: any) => (
      <BottomSheetBackdrop
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.6}
        {...props}
      />
    );

    useImperativeHandle(ref, () => ({
      present: () => bottomSheetModalRef.current?.present(),
      close: () => bottomSheetModalRef.current?.close(),
    }));

    return (
      <BottomSheetModal
        ref={bottomSheetModalRef}
        snapPoints={snapPoints}
        onChange={onChange}
        stackBehavior={stackBehavior}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: "transparent" }}
        handleIndicatorStyle={{ backgroundColor: "#999" }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
      >
        <BottomSheetView
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: Colors.lightGray,

            overflow: "hidden",
            borderRadius: 20,
          }}
        >
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

AppBottomSheetModal.displayName = "AppBottomSheetModal";

export default AppBottomSheetModal;
