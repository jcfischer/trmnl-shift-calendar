require 'yaml'
require 'liquid'
require 'minitest/autorun'

class ShiftImportTest < Minitest::Test
  def setup
    @root = File.expand_path('..', __dir__)
    @settings = YAML.safe_load(File.read(File.join(@root,'src/settings.yml')))
    @preview = YAML.safe_load(File.read(File.join(@root,'.trmnlp.yml')))
  end

  def test_defaults
    assert_operator @settings.fetch('description').length, :<, 35
    assert_equal 'static', @settings.fetch('strategy')
    fields = @settings.fetch('custom_fields').select { |f| f.key?('default') }
    assert_equal @preview.fetch('custom_fields'), fields.to_h { |f| [f['keyname'], f['default']] }
  end

  def test_import_layouts_and_escaping
    shared = File.read(File.join(@root,'src/shared.liquid'))
    fields = @preview.fetch('custom_fields').merge('name_a' => 'A & "B"')
    trmnl = {'user'=>{'time_zone_iana'=>'Europe/Zurich'},'plugin_settings'=>{'custom_fields_values'=>fields}}
    %w[full half_horizontal half_vertical quadrant].each do |view|
      markup = File.read(File.join(@root,"src/#{view}.liquid"))
      html = Liquid::Template.parse(shared + markup, error_mode: :strict).render!({'trmnl'=>trmnl}, strict_variables: true)
      assert_includes html, 'data-name-a="A &amp; &quot;B&quot;"'
      assert_includes html, 'data-display="icons"'
      fields['shift_display'] = 'labels'
      labels = Liquid::Template.parse(shared + markup).render!({'trmnl'=>trmnl})
      assert_includes labels, 'data-display="labels"'
      fields['shift_display'] = 'icons'
      assert_includes html, 'data-zone="Europe/Zurich"'
      assert_includes html, "data-shift-view=\"#{view}\""
      assert_equal 1, html.scan('<script>').size
    end
  end
end
