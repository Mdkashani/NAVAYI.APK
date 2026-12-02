import 'package:flutter/material.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';

class NavayiIntroAudioControls extends StatelessWidget {
  const NavayiIntroAudioControls({super.key, required this.controller});
  final NavayiIntroAudioController controller;
  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: controller,
    builder: (context, _) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SwitchListTile(
        contentPadding: EdgeInsets.zero,
        title: const Text('Intro and relaxation audio'),
        subtitle: Text(controller.enabledByUser ? 'Enabled by your choice' : 'Off until you enable it'),
        value: controller.enabledByUser,
        onChanged: controller.setEnabledByUser,
      ),
      Row(children: [
        IconButton(onPressed: controller.enabledByUser ? controller.togglePlayPause : null,
          icon: Icon(controller.isPlaying ? Icons.pause_rounded : Icons.play_arrow_rounded)),
        IconButton(onPressed: controller.enabledByUser ? controller.stopWithFadeOut : null,
          icon: const Icon(Icons.stop_rounded)),
        Expanded(child: Slider(
          value: controller.targetVolume, min: 0, max: 1,
          onChanged: controller.setTargetVolume,
        )),
        Text('${(controller.currentVolume * 100).round()}%'),
      ]),
    ]),
  );
}
