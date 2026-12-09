import { useEffect, useState } from "react";
import { createThen, errorMessage, readSourceRecord } from "@tc-program-integration/power-kit/core";
import {
  Field,
  FormContext,
  LanguageSwitch,
  mountPage,
  Page,
  SaveBar,
  checkRequired,
  emptyValue,
  focusField,
  text,
  useSaveBar,
  useUiStrings,
  type FieldValue,
} from "@tc-program-integration/power-kit/ui";

const fieldSpecs = {
  topic: text({ id: "topic", label: { en: "Topic", fr: "Sujet" }, required: true, maxLength: 200 }),
  notes: text({ id: "notes", label: { en: "Notes", fr: "Notes" }, rows: 4 }),
};

function CallbackPage() {
  const strings = useUiStrings();
  const [values, setValues] = useState<Record<string, FieldValue>>({
    topic: emptyValue(fieldSpecs.topic),
    notes: emptyValue(fieldSpecs.notes),
  });
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const bar = useSaveBar(async () => {
    const check = checkRequired(fieldSpecs, values, () => true, strings);
    if (check.first) {
      setErrors(check.errors);
      focusField(fieldSpecs[check.first]);
      return false;
    }
    try {
      const source = readSourceRecord();
      await createThen("contoso_callback", { contoso_topic: String(values.topic).trim() }, async () => {
        if (source.id) {
          // Link or update source record here
        }
      });
      return { message: { en: "Callback created.", fr: "Rappel créé." } };
    } catch (error) {
      throw new Error(errorMessage(error));
    }
  });

  const { ready } = bar;
  useEffect(() => {
    ready();
  }, [ready]);

  return (
    <FormContext.Provider
      value={{
        specs: fieldSpecs,
        values,
        errors,
        options: {},
        locked: {},
        isVisible: () => true,
        change: (name, value) => {
          setValues((prev) => ({ ...prev, [name]: value }));
          setErrors((prev) => ({ ...prev, [name]: undefined }));
        },
      }}
    >
      <Page title={{ en: "Log callback", fr: "Enregistrer un rappel" }} titleActions={<LanguageSwitch />}>
        <Field name="topic" />
        <Field name="notes" />
        <SaveBar bar={bar} />
      </Page>
    </FormContext.Provider>
  );
}

mountPage(<CallbackPage />);
