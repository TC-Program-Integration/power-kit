/**
 * @file index.ts
 * @description The React UI kit: typed form fields, layout, the save bar, feedback (alerts, badges,
 * spinner), lists, tables, charts, dialogs, tabs, and the English and French languages (the
 * UI's own text and the language switch). Each component is
 * a function component with its own stylesheet (the build bundles the CSS of the components a
 * page uses into the page's page.css). Import from "@tc-program-integration/power-kit/ui" (or "@ui"). See
 * https://tc-program-integration.github.io/docs/tools/libraries/power-kit/ui-forms-and-layout/.
 */

export { initialLanguage, LanguageProvider, useLanguage, useUiStrings } from "./i18n/language";
export { LanguageSwitch } from "./i18n/LanguageSwitch";
export { localize, uiStrings, type BilingualText, type Language, type Localized, type UiStrings } from "./i18n/strings";
export { Alert, type AlertAction, type AlertKind, type AlertProps } from "./alert/Alert";
export { useAsync, type AsyncState } from "./async/useAsync";
export { Badge, type BadgeProps, type BadgeTone } from "./badge/Badge";
export { Chart, type ChartProps } from "./chart/Chart";
export { countBy, sumBy, type Series } from "./chart/aggregate";
export { type ChartDataset, type ChartType } from "./chart/chartConfig";
export { ConfirmDialog, type ConfirmDialogProps } from "./dialog/ConfirmDialog";
export { Modal, type ModalProps } from "./dialog/Modal";
export { MenuButton, type MenuButtonProps, type MenuItemSpec } from "./menu/MenuButton";
export {
  applyPreferences,
  defaultPreferences,
  type Preferences,
  resetPreferences,
  setPreferences,
  startPreferences,
  usePreferences,
} from "./preferences/preferences";
export { SettingsButton } from "./preferences/SettingsButton";
export {
  COMPACT_BELOW,
  DIALOG_BELOW,
  type FormFactor,
  SHEET_BELOW,
  TABLE_BELOW,
  useFormFactor,
} from "./responsive/useFormFactor";
export { SettingsDialog, type SettingsDialogProps } from "./preferences/SettingsDialog";
export { exitMs, useHold, useLeave, usePresence } from "./motion/usePresence";
export { slideMs } from "./motion/motion";
export { type ListEntry, useLeavingList } from "./motion/useLeavingList";
export { DescriptionList, type DescriptionItem, type DescriptionListProps } from "./description-list/DescriptionList";
export { ItemList, type ItemListProps, type ListItem } from "./item-list/ItemList";
export { pageWindow, paginate, type PageWindow } from "./pagination/paginate";
export { Pagination, type PaginationProps } from "./pagination/Pagination";
export { sortRows, type SortDirection, type SortValue } from "./table/sortRows";
export { DataTable, type Column, type DataTableProps, type TableSort } from "./table/DataTable";
export { toCsv, type CsvColumn, type CsvOptions } from "./table/exportCsv";
export { ToastRegion, type ToastRegionProps } from "./toast/Toast";
export { useToast, type ToastController, type ToastItem, type ToastKind } from "./toast/useToast";
export { SegmentedControl, type SegmentedControlProps, type SegmentSpec } from "./segmented/SegmentedControl";
export { Tabs, type TabSpec, type TabsProps } from "./tabs/Tabs";
export { BacklogList, type BacklogListProps } from "./scheduler/BacklogList";
export { Legend, type LegendProps } from "./scheduler/Legend";
export { SchedulerCalendar } from "./scheduler/SchedulerCalendar";
export { addDays, daysBetween, monthEnd, monthStart, step, weekday, weekStart } from "./scheduler/logic/dates";
export { daysLabel, rangeLabel, rangeOf } from "./scheduler/logic/range";
export { Toolbar, type ToolbarProps } from "./scheduler/Toolbar";
export { useSchedulerStrings } from "./scheduler/useSchedulerStrings";
export {
  AddIcon,
  AirplaneIcon,
  ArrowCounterclockwiseIcon,
  CalendarIcon,
  CheckmarkSaveIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DismissIcon,
  FilterIcon,
  InfoIcon,
  PeopleTeamIcon,
  PersonIcon,
  TableListIcon,
  TrayIcon,
  WarningTriangleIcon,
  type IconProps,
} from "./icons/icons";
export {
  FlagIcon,
  LinesIcon,
  LinkIcon,
  MoreIcon,
  PrintIcon,
  ProhibitedIcon,
  SettingsIcon,
  TagIcon,
} from "./icons/icons-more";
export { TeamGrid, type TeamGridProps } from "./scheduler/team/TeamGrid";
export type {
  ColourKey,
  OutlookColour,
  DayChange,
  DayRange,
  DayString,
  LegendItem,
  OutsideDrop,
  OutsideItem,
  SchedulerCalendarProps,
  SchedulerEvent,
  SchedulerResource,
  SchedulerView,
} from "./scheduler/types";
export { CheckboxListField } from "./field/CheckboxListField";
export { DateField } from "./field/DateField";
export { DateTimeField, type DateTimeFieldProps } from "./field/DateTimeField";
export { controlA11y, FieldShell } from "./field/FieldShell";
export { FileUploadField, type FileUploadFieldProps } from "./field/FileUploadField";
export { LookupField, type LookupFieldProps } from "./field/LookupField";
export { MultiSelectField, type MultiSelectFieldProps } from "./field/MultiSelectField";
export { NumberField } from "./field/NumberField";
export { SelectField } from "./field/SelectField";
export { Spinner, type SpinnerProps, type SpinnerSize } from "./spinner/Spinner";
export { EmptyState, type EmptyStateAction, type EmptyStateProps } from "./empty-state/EmptyState";
export { LoadingState, type LoadingStateProps } from "./loading/LoadingState";
export { SwitchField, type SwitchFieldProps } from "./field/SwitchField";
export { TextField } from "./field/TextField";
export { Field } from "./form/Field";
export { FormContext, useForm, type FormContextValue } from "./form/FormContext";
export { useFormState, type FormState, type UseFormStateOptions } from "./form/useFormState";
export {
  formatMultiChoice,
  parseChoice,
  parseDate,
  parseDateTime,
  parseId,
  parseMultiChoice,
  parseNumber,
  parseSwitch,
  parseYesNo,
} from "./form/parse";
export { checkRequired, focusField, isEmpty, requiredError, requiredMessage } from "./form/required";
export {
  checkboxes,
  choice,
  date,
  dateTime,
  fileUpload,
  lookup,
  lookupPicker,
  multiChoice,
  number,
  text,
  time,
  toggle,
  yesNo,
} from "./form/specs";
export {
  emptyValue,
  type DateTimeSpec,
  type ExtraOption,
  type FieldSpec,
  type FieldValue,
  type FileSpec,
  type LookupSpec,
  type MultiSelectSpec,
  type Option,
  type SwitchSpec,
} from "./form/types";
export { RecordPicker, type RecordPickerProps } from "./record-picker/RecordPicker";
export { Card, type CardProps, type CardTag } from "./layout/Card";
export { Page, type PageBackground, type PageChrome, type PageProps, Row, Section } from "./layout/layout";
export { mountPage } from "./layout/mountPage";
export { Button, type ButtonProps, type ButtonVariant } from "./save-bar/Button";
export { VisuallyHidden, type VisuallyHiddenProps, type VisuallyHiddenTag } from "./utilities/VisuallyHidden";
export { SaveBar } from "./save-bar/SaveBar";
export { type SaveResult, useSaveBar, type SaveBarController } from "./save-bar/useSaveBar";
export { TestDataBox } from "./test-data/TestDataBox";
