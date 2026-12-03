import 'package:flutter/material.dart';
import '../../core/audio/navayi_intro_audio_controller.dart';

class NavayiIntroAudioControls extends StatelessWidget {
  const NavayiIntroAudioControls({super.key, required this.controller});
  final NavayiIntroAudioController controller;

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: controller,
        builder: (context, _) => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('NAVAYI music'),
              subtitle: Text(
                controller.enabledByUser
                    ? 'Enabled by your choice'
                    : 'Off until you enable it',
              ),
              value: controller.enabledByUser,
              onChanged: controller.setEnabledByUser,
            ),
            Row(
              children: [
                IconButton(
                  tooltip: controller.isPlaying ? 'Pause music' : 'Play music',
                  onPressed: controller.enabledByUser
                      ? controller.togglePlayPause
                      : null,
                  icon: Icon(
                    controller.isPlaying
                        ? Icons.pause_rounded
                        : Icons.play_arrow_rounded,
                  ),
                ),
                IconButton(
                  tooltip: 'Stop music',
                  onPressed: controller.enabledByUser
                      ? controller.stopMusicImmediately
                      : null,
                  icon: const Icon(Icons.stop_rounded),
                ),
                Expanded(
                  child: Slider(
                    value: controller.targetVolume,
                    min: 0,
                    max: 1,
                    onChanged: controller.setTargetVolume,
                  ),
                ),
                Text('${(controller.targetVolume * 100).round()}%'),
              ],
            ),
          ],
        ),
      );
}
