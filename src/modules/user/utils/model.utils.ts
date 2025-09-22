export const getUserChangedFields = (
  model: Record<string, any>,
  previousValues: Record<string, any>,
) => {
  const changedFields = Object.keys(model).filter(
    (key) => model[key] !== previousValues[key],
  );

  return changedFields;
};

export const getUserValues = (
  model: Record<string, any>,
  changedFields: string[],
) => {
  const values = changedFields.reduce((newValues, field) => {
    newValues[field] = model[field];

    return newValues;
  }, {});

  return values;
};
