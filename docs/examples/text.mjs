export function uppercase({ text }) {
  return { result: text.toUpperCase() };
}

export async function uppercaseFile({ document }) {
  const text = await document.text();
  return {
    result: new File([text.toUpperCase()], document.name, {
      type: 'text/plain'
    })
  };
}
