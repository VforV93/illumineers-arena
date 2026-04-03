import { CharacterCard } from '../../../core/card/CharacterCard';
import { EffectName, RelativePlayer } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DonaldDuckFlusteredSorcerer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '73_ARI',
            internalName: 'donald duck_flustered sorcerer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OBFUSCATE!] Opponents need 25 lore to win the game.',
            targetController: RelativePlayer.Opponent,
            ongoingEffect: OngoingEffectBuilder.player.static(EffectName.LoreToWin, 25),
        });
    }
}
