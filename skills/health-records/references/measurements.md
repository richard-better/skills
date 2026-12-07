# Naming measurements that are not lab tests

Vital signs, function tests and scans get rows like lab results, with an empty `specimen`. Their
canonical name says everything that changes what the number means, so one name is one trend:

- **When, relative to a treatment:** the plain name is the baseline; a value after a
  bronchodilator or other challenge adds it: `FEV1 post-bronchodilator`.
- **Measured or relative to predicted:** the measured value takes the plain name, a printed
  percent of predicted is `FEV1 % predicted`, and the predicted value itself gets no row.
- **Where:** the site as the report scopes it (`BMD lumbar spine` for L1-L4), and the side
  whenever the report states one: `BMD total hip left`. Audiometry adds ear and frequency.
- **What, not the vendor's label:** name the quantity itself. MEF25 is `FEF75`; fat as a share
  of total mass is `Body fat %`, of soft tissue `Tissue fat %`.

The analyte table names the common ones; LOINC has separate codes for pre and post
bronchodilator values and for each side, and none for some sites, where `-` is right.
