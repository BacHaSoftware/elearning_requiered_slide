from odoo.exceptions import UserError
from odoo.tests import TransactionCase, tagged


@tagged('post_install', '-at_install')
class TestRequiredSlide(TransactionCase):
    def test_later_slide_requires_first_slide_completion(self):
        channel = self.env['slide.channel'].create({
            'name': 'Market Required Course', 'channel_type': 'training',
        })
        first = self.env['slide.slide'].create({
            'name': 'First market slide', 'channel_id': channel.id,
            'slide_category': 'article', 'is_required': True, 'sequence': 1,
        })
        later = self.env['slide.slide'].create({
            'name': 'Later market slide', 'channel_id': channel.id,
            'slide_category': 'article', 'sequence': 2,
        })
        partner = self.env.user.partner_id
        self.assertEqual(channel.with_user(self.env.user).current_req_slide, first)
        self.assertTrue(later.missing_requirement)
        with self.assertRaises(UserError):
            self.env['slide.slide.partner'].create({
                'slide_id': later.id, 'partner_id': partner.id,
            })
        self.env['slide.slide.partner'].create({
            'slide_id': first.id, 'partner_id': partner.id, 'completed': True,
        })
        channel.invalidate_recordset()
        later.invalidate_recordset()
        self.assertFalse(later.missing_requirement)
        self.env['slide.slide.partner'].create({
            'slide_id': later.id, 'partner_id': partner.id,
        })
