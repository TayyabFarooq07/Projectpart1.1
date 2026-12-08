const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const { requireLogin, asyncHandler } = require('../middleware/auth');

const router = express.Router();

// Collect and clean submitted report information.
function getValues(body) {
    return {
        type: String(body.type || '').trim(),
        item: String(body.item || '').trim(),
        location: String(body.location || '').trim(),
        date: String(body.date || '').trim(),
        details: String(body.details || '').trim()
    };
}

// Validate report fields.
function isValid(values) {
    return ['Lost', 'Found'].includes(values.type) &&
        values.item &&
        values.location &&
        /^\d{4}-\d{2}-\d{2}$/.test(values.date) &&
        values.item.length <= 80 &&
        values.location.length <= 80 &&
        values.details.length <= 300;
}

// Display all reports stored in MongoDB.
router.get('/', asyncHandler(async (req, res) => {
    const reports = await Report.find()
        .sort({ createdAt: -1 })
        .lean();

    res.render('index', {
        title: 'Campus Lost & Found',
        reports
    });
}));

// Display the new report form.
router.get('/reports/new', requireLogin, (req, res) => {
    res.render('new-report', {
        title: 'Post an Item',
        error: null,
        values: {},
        editing: false,
        formAction: '/reports'
    });
});

// Save a new report to MongoDB.
router.post('/reports', requireLogin, asyncHandler(async (req, res) => {
    const values = getValues(req.body);

    if (!isValid(values)) {
        return res.status(400).render('new-report', {
            title: 'Post an Item',
            error: 'Please complete all required fields.',
            values,
            editing: false,
            formAction: '/reports'
        });
    }

    await Report.create({
        ...values,
        createdBy: req.session.user.id
    });

    res.redirect('/');
}));

// Find a report belonging to the logged-in user.
async function findOwnedReport(req) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return null;
    }

    return Report.findOne({
        _id: req.params.id,
        createdBy: req.session.user.id
    });
}

// Display the edit form.
router.get('/reports/:id/edit', requireLogin,
    asyncHandler(async (req, res) => {

    const report = await findOwnedReport(req);

    if (!report) {
        return res.status(404).render('message', {
            title: 'Report unavailable',
            message: 'You cannot edit this report.'
        });
    }

    res.render('edit-report', {
        title: 'Edit Report',
        error: null,
        values: report,
        editing: true,
        formAction: `/reports/${report._id}/edit`
    });
}));

// Update an existing report.
router.post('/reports/:id/edit', requireLogin,
    asyncHandler(async (req, res) => {

    const report = await findOwnedReport(req);

    if (!report) {
        return res.status(404).render('message', {
            title: 'Report unavailable',
            message: 'You cannot edit this report.'
        });
    }

    const values = getValues(req.body);

    if (!isValid(values)) {
        return res.status(400).render('edit-report', {
            title: 'Edit Report',
            error: 'Please complete all required fields.',
            values,
            editing: true,
            formAction: `/reports/${report._id}/edit`
        });
    }

    report.set(values);
    await report.save();

    res.redirect('/');
}));

// Delete a report belonging to the logged-in user.
router.post('/reports/:id/delete', requireLogin,
    asyncHandler(async (req, res) => {

    const report = await findOwnedReport(req);

    if (!report) {
        return res.status(404).render('message', {
            title: 'Report unavailable',
            message: 'You cannot delete this report.'
        });
    }

    await report.deleteOne();

    res.redirect('/');
}));

module.exports = router;