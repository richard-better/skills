# Finding a LOINC code

Search the National Library of Medicine's LOINC index by analyte name only (free, no key):

```
https://clinicaltables.nlm.nih.gov/api/loinc_items/v3/search?terms=<analyte>&df=LOINC_NUM,LONG_COMMON_NAME
```

Read each candidate's full name, not only its common name: its property must match the unit
(Moles/volume for mmol/L, Mass/volume for mg/dL), its system the specimen, and its method the
report. Pass the code in `loinc`; later merges reuse it for the same name and unit. Leave it
empty when unsure, and pass `-` when you looked and no code fits, such as an allergen named only
by genus, so `check` stops asking.
