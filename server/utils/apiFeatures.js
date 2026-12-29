export class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  search() {
    if (typeof this.queryString.keyword === 'string') {
      const kw = this.queryString.keyword.replace(/[^a-zA-Z0-9À-ɏ\s'\-]/g, '').trim();
      if (!kw) return this;

      this.query = this.query.where({
        $or: [
          { name:        { $regex: kw, $options: 'i' } },
          { description: { $regex: kw, $options: 'i' } },
        ],
      });
    }
    return this;
  }

  sort() {
    if (typeof this.queryString.sort === 'string') {
      const s = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(s);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (typeof this.queryString.fields === 'string') {
      const f = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(f);
    }
    return this;
  }

  paginate() {
    const page = Number(this.queryString.page) || 1;
    const limit = Number(this.queryString.limit) || 12;
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }
}
