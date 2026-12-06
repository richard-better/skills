# Finding a LOINC code

The merge fills LOINC from `analytes.csv` when the unit matches. For a test it does not know,
search by analyte name only:

```
https://clinicaltables.nlm.nih.gov/api/loinc_items/v3/search?terms=<analyte>&df=LOINC_NUM,LONG_COMMON_NAME
```

Read each candidate's fully specified name, not only its common name: its property must match
the unit (Moles/volume for mmol/L, Mass/volume for mg/dL, arbitrary concentration only for
arbitrary units), its system the specimen, and its method the report. Pass the code in the row's
`loinc` column. Leave it empty when unsure. The analyte table lists some names with no code on
purpose, where the code depends on something reports rarely print: the method for eGFR, FEU or
DDU for D-dimer. `check` does not warn for those.
