# Naming measurements that are not lab tests

Vital signs, function tests and scans get rows like lab results, with an empty `specimen`. Their
canonical name says everything that changes what the number means, so one name is one trend:

- **When, relative to a treatment:** the plain name is the baseline. A value after a
  bronchodilator, exercise or other challenge adds it: `FEV1 post-bronchodilator`.
- **Measured or relative to predicted:** the measured value takes the plain name. A printed
  percent of predicted is its own result, `FEV1 % predicted`. A predicted value itself is a
  reference, not a result: it gets no row.
- **Where:** a site goes in the name, and a side after it: `BMD lumbar spine`, `BMD femoral neck
  left`, `T-score total hip right`. Name the site as the report scopes it; L1-L4 is `lumbar
  spine`.
- **Which ear or frequency:** an audiometry threshold names ear and frequency: `Hearing threshold
  left 1000 Hz` in dB.

Blood pressure is two rows, `Systolic blood pressure` and `Diastolic blood pressure`.

The analyte table holds the common ones (spirometry, DEXA at lumbar spine, total hip and femoral
neck, SpO2, temperature, weight, height, BMI, blood pressure, heart rate). For others, find the
code with [loinc.md](loinc.md); LOINC has separate codes for pre and post bronchodilator values
and for left and right sites, and none for some sites, where `-` is right.
