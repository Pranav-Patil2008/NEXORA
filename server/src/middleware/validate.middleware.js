import mongoose from "mongoose";

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fail = (res, errors) =>
  res.status(400).json({
    success: false,
    message: "Validation failed",
    errors,
  });

// ==========================================
// OBJECT ID
// ==========================================

export const validateObjectId =
  (paramName) =>
  (req, res, next) => {
    const value =
      req.params[paramName];

    if (
      !mongoose.Types.ObjectId.isValid(
        value,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName}`,
      });
    }

    next();
  };

// ==========================================
// STRING
// ==========================================

const stringField = (
  value,
  name,
  {
    required = false,
    min = 1,
    max = 200,
  } = {},
) => {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return required
      ? `${name} is required`
      : null;
  }

  if (typeof value !== "string") {
    return `${name} must be a string`;
  }

  const trimmed = value.trim();

  if (trimmed.length < min) {
    return `${name} must be at least ${min} characters`;
  }

  if (trimmed.length > max) {
    return `${name} cannot exceed ${max} characters`;
  }

  return null;
};

// ==========================================
// REGISTER
// ==========================================

export const validateRegister = (
  req,
  res,
  next,
) => {
  const {
    firstName,
    lastName,
    email,
    password,
    college,
  } = req.body;

  const errors = [];

  for (const [
    value,
    name,
    options,
  ] of [
    [
      firstName,
      "firstName",
      {
        required: true,
        min: 2,
        max: 50,
      },
    ],
    [
      lastName,
      "lastName",
      {
        required: true,
        min: 2,
        max: 50,
      },
    ],
    [
      email,
      "email",
      {
        required: true,
        min: 5,
        max: 254,
      },
    ],
    [
      college,
      "college",
      {
        required: true,
        min: 2,
        max: 150,
      },
    ],
  ]) {
    const error =
      stringField(
        value,
        name,
        options,
      );

    if (error) {
      errors.push(error);
    }
  }

  if (
    email &&
    !EMAIL_REGEX.test(
      String(email).trim(),
    )
  ) {
    errors.push(
      "email must be a valid email address",
    );
  }

  if (
    typeof password !== "string" ||
    password.length < 8
  ) {
    errors.push(
      "password must be at least 8 characters",
    );
  }

  if (
    typeof password === "string" &&
    !/[A-Za-z]/.test(password)
  ) {
    errors.push(
      "password must contain at least one letter",
    );
  }

  if (
    typeof password === "string" &&
    !/\d/.test(password)
  ) {
    errors.push(
      "password must contain at least one number",
    );
  }

  return errors.length
    ? fail(res, errors)
    : next();
};

// ==========================================
// LOGIN
// ==========================================

export const validateLogin = (
  req,
  res,
  next,
) => {
  const {
    email,
    password,
  } = req.body;

  const errors = [];

  if (
    typeof email !== "string" ||
    !EMAIL_REGEX.test(
      email.trim(),
    )
  ) {
    errors.push(
      "A valid email is required",
    );
  }

  if (
    typeof password !== "string" ||
    password.length < 1
  ) {
    errors.push(
      "password is required",
    );
  }

  return errors.length
    ? fail(res, errors)
    : next();
};

// ==========================================
// EVENT
// ==========================================

export const validateEvent = (
  req,
  res,
  next,
) => {
  const {
    title,
    description,
    date,
    location,
    capacity,
    tags,
    image,
  } = req.body;

  const errors = [];

  for (const [
    value,
    name,
    options,
  ] of [
    [
      title,
      "title",
      {
        required: true,
        min: 3,
        max: 100,
      },
    ],
    [
      description,
      "description",
      {
        required: true,
        min: 10,
        max: 5000,
      },
    ],
    [
      location,
      "location",
      {
        required: true,
        min: 2,
        max: 200,
      },
    ],
  ]) {
    const error =
      stringField(
        value,
        name,
        options,
      );

    if (error) {
      errors.push(error);
    }
  }

  if (
    !date ||
    Number.isNaN(
      new Date(date).getTime(),
    )
  ) {
    errors.push(
      "date must be a valid date",
    );
  } else if (
    new Date(date) <= new Date()
  ) {
    errors.push(
      "date must be in the future",
    );
  }

  const numericCapacity =
    Number(capacity);

  if (
    !Number.isInteger(
      numericCapacity,
    ) ||
    numericCapacity < 1 ||
    numericCapacity > 100000
  ) {
    errors.push(
      "capacity must be a whole number between 1 and 100000",
    );
  }

  if (
    tags !== undefined &&
    (!Array.isArray(tags) ||
      tags.length > 20 ||
      tags.some(
        (t) =>
          typeof t !== "string" ||
          t.trim().length > 40,
      ))
  ) {
    errors.push(
      "tags must be an array of at most 20 short strings",
    );
  }

  if (
    image !== undefined &&
    (typeof image !== "string" ||
      image.length > 2000)
  ) {
    errors.push(
      "image must be a string of at most 2000 characters",
    );
  }

  return errors.length
    ? fail(res, errors)
    : next();
};

// ==========================================
// EVENT UPDATE
// ==========================================

export const validateEventUpdate = (
  req,
  res,
  next,
) => {
  const allowed = [
    "title",
    "description",
    "date",
    "location",
    "capacity",
    "tags",
    "image",
    "category",
    "status",
    "latitude",
    "longitude",
    "building",
    "waitlistEnabled",
    "collegeId",
    "departmentId",
    "eventType",
    "budget",
    "expectedRevenue",
    "teamEvent",
    "teamMinSize",
    "teamMaxSize",
    "approvalRequired",
  ];

  const unknown = Object.keys(
    req.body,
  ).filter(
    (key) => !allowed.includes(key),
  );

  if (unknown.length) {
    return fail(res, [
      `Unsupported fields: ${unknown.join(
        ", ",
      )}`,
    ]);
  }

  const errors = [];

  if (
    req.body.title !== undefined
  ) {
    const error =
      stringField(
        req.body.title,
        "title",
        {
          min: 3,
          max: 100,
        },
      );

    if (error) errors.push(error);
  }

  if (
    req.body.description !==
    undefined
  ) {
    const error =
      stringField(
        req.body.description,
        "description",
        {
          min: 10,
          max: 5000,
        },
      );

    if (error) errors.push(error);
  }

  if (
    req.body.location !== undefined
  ) {
    const error =
      stringField(
        req.body.location,
        "location",
        {
          min: 2,
          max: 200,
        },
      );

    if (error) errors.push(error);
  }

  if (
    req.body.date !== undefined
  ) {
    if (
      Number.isNaN(
        new Date(
          req.body.date,
        ).getTime(),
      ) ||
      new Date(req.body.date) <=
        new Date()
    ) {
      errors.push(
        "date must be a valid future date",
      );
    }
  }

  if (
    req.body.capacity !== undefined
  ) {
    const capacity = Number(
      req.body.capacity,
    );

    if (
      !Number.isInteger(
        capacity,
      ) ||
      capacity < 1 ||
      capacity > 100000
    ) {
      errors.push(
        "capacity must be a whole number between 1 and 100000",
      );
    }
  }

  if (
    req.body.tags !== undefined &&
    (!Array.isArray(
      req.body.tags,
    ) ||
      req.body.tags.length > 20)
  ) {
    errors.push(
      "tags must be an array of at most 20 items",
    );
  }

  for (const [field, min, max] of [
    ["budget", 0, 1_000_000_000],
    ["expectedRevenue", 0, 1_000_000_000],
    ["teamMinSize", 1, 1000],
    ["teamMaxSize", 1, 1000],
  ]) {
    if (req.body[field] !== undefined) {
      const value = Number(req.body[field]);
      if (!Number.isFinite(value) || value < min || value > max) {
        errors.push(`${field} must be between ${min} and ${max}`);
      }
    }
  }

  if (
    req.body.teamMinSize !== undefined &&
    req.body.teamMaxSize !== undefined &&
    Number(req.body.teamMinSize) > Number(req.body.teamMaxSize)
  ) {
    errors.push("teamMinSize cannot exceed teamMaxSize");
  }

  if (req.body.approvalRequired !== undefined && typeof req.body.approvalRequired !== "boolean") {
    errors.push("approvalRequired must be a boolean");
  }

  if (req.body.waitlistEnabled !== undefined && typeof req.body.waitlistEnabled !== "boolean") {
    errors.push("waitlistEnabled must be a boolean");
  }

  return errors.length
    ? fail(res, errors)
    : next();
};

// ==========================================
// ROLE
// ==========================================

export const validateRoleChange = (
  req,
  res,
  next,
) => {
  const roles = [
    "participant",
    "organizer",
    "admin",
    "judge",
    "guest",
  ];

  if (
    !roles.includes(
      req.body.role,
    )
  ) {
    return fail(res, [
      `role must be one of: ${roles.join(
        ", ",
      )}`,
    ]);
  }

  next();
};

// ==========================================
// REGISTRATION
// ==========================================

export const validateRegistration = (
  req,
  res,
  next,
) => {
  if (
    req.body.specialRequirements !==
      undefined &&
    (typeof req.body
      .specialRequirements !==
      "string" ||
      req.body.specialRequirements
        .length > 1000)
  ) {
    return fail(res, [
      "specialRequirements must be a string of at most 1000 characters",
    ]);
  }

  next();
};

// ==========================================
// SCORE
// ==========================================

export const validateScore = (
  req,
  res,
  next,
) => {
  const {
    points,
    achievements,
    userName,
    college,
  } = req.body;

  const errors = [];

  if (points !== undefined) {
    const value = Number(
      points,
    );

    if (
      !Number.isFinite(value) ||
      value < -100000 ||
      value > 100000
    ) {
      errors.push(
        "points must be a finite number between -100000 and 100000",
      );
    }
  }

  if (
    achievements !==
      undefined &&
    (!Array.isArray(
      achievements,
    ) ||
      achievements.length > 50 ||
      achievements.some(
        (a) =>
          typeof a !== "string" ||
          a.length > 100,
      ))
  ) {
    errors.push(
      "achievements must be an array of at most 50 short strings",
    );
  }

  if (
    userName !== undefined &&
    (typeof userName !==
      "string" ||
      userName.trim().length >
        100)
  ) {
    errors.push(
      "userName must be a short string",
    );
  }

  if (
    college !== undefined &&
    (typeof college !==
      "string" ||
      college.trim().length >
        150)
  ) {
    errors.push(
      "college must be a short string",
    );
  }

  return errors.length
    ? fail(res, errors)
    : next();
};

// ==========================================
// INVITATION
// ==========================================

export const validateInvitation = (
  req,
  res,
  next,
) => {
  const {
    eventId,
    recipientId,
    recipientEmail,
    recipientName,
    recipientRole,
    guestCategory,
    message,
    expiresAt,
  } = req.body || {};

  const errors = [];

  // ========================================
  // EVENT
  // ========================================

  if (
    !mongoose.Types.ObjectId.isValid(
      eventId,
    )
  ) {
    errors.push(
      "eventId must be a valid event ID",
    );
  }

  // ========================================
  // RECIPIENT
  // ========================================

  if (
    !recipientId &&
    !recipientEmail
  ) {
    errors.push(
      "Either recipientId or recipientEmail is required",
    );
  }

  if (
    recipientId !== undefined &&
    recipientId !== null &&
    recipientId !== ""
  ) {
    if (
      !mongoose.Types.ObjectId.isValid(
        recipientId,
      )
    ) {
      errors.push(
        "recipientId must be a valid user ID",
      );
    }
  }

  // ========================================
  // EMAIL
  // ========================================

  if (
    recipientEmail !==
      undefined &&
    recipientEmail !== ""
  ) {
    if (
      typeof recipientEmail !==
        "string" ||
      !EMAIL_REGEX.test(
        recipientEmail.trim(),
      )
    ) {
      errors.push(
        "recipientEmail must be a valid email address",
      );
    }
  }

  // ========================================
  // NAME
  // ========================================

  if (
    recipientName !==
      undefined &&
    (
      typeof recipientName !==
        "string" ||
      recipientName.trim()
        .length > 200
    )
  ) {
    errors.push(
      "recipientName must be a string of at most 200 characters",
    );
  }

  // ========================================
  // MESSAGE
  // ========================================

  if (
    message !== undefined &&
    (
      typeof message !==
        "string" ||
      message.trim().length >
        1000
    )
  ) {
    errors.push(
      "message must be a string of at most 1000 characters",
    );
  }

  // ========================================
  // EXPIRATION
  // ========================================

  if (
    expiresAt !== undefined &&
    expiresAt !== null &&
    expiresAt !== ""
  ) {
    const date =
      new Date(expiresAt);

    if (
      Number.isNaN(
        date.getTime(),
      )
    ) {
      errors.push(
        "expiresAt must be a valid date",
      );
    } else if (
      date <= new Date()
    ) {
      errors.push(
        "expiresAt must be in the future",
      );
    }
  }

  return errors.length
    ? fail(res, errors)
    : next();
};