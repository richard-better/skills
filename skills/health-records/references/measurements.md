# Naming measurements that are not lab tests

Vital signs, function tests and scans get rows like lab results, with an empty `specimen`. Their
canonical name says everything that changes what the number means, so one name is one trend:

- **When, relative to a treatment:** the plain name is the baseline; a value after a
  bronchodilator or other challenge adds it: `FEV1 post-bronchodilator`.
- **Measured or relative to predicted:** the measured value takes the plain name, a printed
  percent of predicted is `FEV1 % predicted`, and the predicted value itself gets no row.
- **Where:** the site as the report scopes it (`BMD lumbar spine` for L1-L4, `T-score total
  hip`), with a side after it only when the report measures both: `BMD femoral neck left`.
- **Which ear and frequency** for audiometry: `Hearing threshold left 1000 Hz`.

The analyte table names the common ones: spirometry, DEXA, SpO2, temperature, weight, height,
BMI, `Systolic blood pressure`, `Diastolic blood pressure` and heart rate. LOINC has separate
codes for pre and post bronchodilator values and none for some sites, where `-` is right.
