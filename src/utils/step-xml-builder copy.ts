function getExpectedResult(step: string): string {
  const s = step.toLowerCase();

  if (s.includes("login")) {
    return "User should be logged in successfully";
  }

  if (s.includes("launch")) {
    return "Application should be launched successfully";
  }

  if (s.includes("submit")) {
    return "Form should be submitted successfully";
  }

  if (s.includes("navigate") || s.includes("open")) {
    return "Target page should be displayed successfully";
  }

  if (s.includes("select")) {
    return "Option should be selected successfully";
  }

  if (s.includes("enter") || s.includes("fill")) {
    return "Input should be entered successfully";
  }

  if (s.includes("upload")) {
    return "File should be uploaded successfully";
  }

  if (s.includes("verify") || s.includes("validate")) {
    return "Validation should be successful";
  }

  if (s.includes("click")) {
    return "Action should be performed successfully";
  }

  return "Expected outcome validated successfully";
}

export function buildStepsXml(steps: string[]) {
  let xml = `<steps id="0" last="${steps.length}">`;

  steps.forEach((step, index) => {
    xml += `
      <step id="${index + 1}" type="ActionStep">
        <parameterizedString isformatted="true">${step}</parameterizedString>
        <parameterizedString isformatted="true">${getExpectedResult(step)}</parameterizedString>
      </step>`;
  });

  xml += `</steps>`;

  return xml;
}
