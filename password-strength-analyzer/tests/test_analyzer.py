import tempfile
import unittest
from pathlib import Path
from analyzer import analyze_password
from analyzer.general_analysis import analyze_general
from analyzer.personal_analysis import analyze_personal
from analyzer.dictionary_analysis import analyze_dictionary

class AnalyzerTests(unittest.TestCase):
    def test_general_patterns(self):
        result = analyze_general('P@ssw0rd123')
        self.assertEqual(result['length'], 11)
        self.assertGreater(result['entropy']['bits'], 0)
        self.assertTrue(result['patterns'])

    def test_personal_name_and_birth_year(self):
        result = analyze_personal('Rahul@2005', {'first_name':'Rahul', 'dob':'2005-08-15'})
        self.assertTrue(any('First name' in item for item in result['detected']))
        self.assertTrue(any('birth' in item.lower() for item in result['detected']))

    def test_personal_result_identifies_supplied_field_and_value(self):
        result = analyze_personal(
            'Deekshith@2005',
            {'first_name': 'Deekshith', 'username': 'deekshith_07', 'dob': '2005-08-15'}
        )
        self.assertTrue(any('First name detected: Deekshith' == item for item in result['detected']))
        self.assertTrue(any(match['field'] == 'First name' and match['value'] == 'Deekshith'
                            for match in result['matches']))
        self.assertTrue(any('Birth year' in item for item in result['combinations']))

    def test_personal_common_substitution(self):
        result = analyze_personal('R@hul2024', {'first_name': 'Rahul'})
        self.assertTrue(any(match['field'] == 'First name' for match in result['matches']))

    def test_dictionary_exact_and_variation(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'local.txt'
            path.write_text('password\nwelcome\n', encoding='utf-8')
            exact = analyze_dictionary('password', temp)
            self.assertTrue(exact['match_found'])
            variation = analyze_dictionary('password123', temp)
            self.assertTrue(variation['match_found'])

    def test_combined_selected_methods(self):
        with tempfile.TemporaryDirectory() as temp:
            (Path(temp) / 'common.txt').write_text('password\n', encoding='utf-8')
            result = analyze_password('Rahul@2005', ['general','personal','dictionary'],
                {'first_name':'Rahul','dob':'2005-08-15'}, temp)
            self.assertEqual(set(result['sections']), {'general','personal','dictionary'})
            self.assertIn('score', result)
            self.assertTrue(result['recommendations'])

if __name__ == '__main__':
    unittest.main()
