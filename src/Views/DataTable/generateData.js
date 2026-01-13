import { faker } from '@faker-js/faker';

const generateData = (totalRows = 5) => {
  let rows = [];
  for (let i = 0; i < totalRows; i++) {
    rows.push({
      "name":i+1,
      "country":faker.location.country(),
      "company":faker.company.name(),
      "representative":faker.person.middleName(),
      "id":i
    });
  }

  return rows;
};

export default generateData;