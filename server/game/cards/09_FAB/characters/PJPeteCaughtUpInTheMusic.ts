import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PJPeteCaughtUpInTheMusic extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '114_FAB',
            internalName: 'p.j. pete_caught up in the music'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SHOUT OUT LOUD!] Whenever you play a song, this character gets +2 <STRENGTH> this turn.',
            when: {
                onCardPlayed: (event, context) => event.card.controller === context.source.controller && event.card.isSong()
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                })
            })
        });
    }
}