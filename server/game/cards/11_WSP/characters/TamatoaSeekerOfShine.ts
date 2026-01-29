import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TamatoaSeekerOfShine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '156_WSP',
            internalName: 'tamatoa_seeker of shine',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ANYTHING THAT GLITTERS] Whenever you put a card under one of your characters or locations, this character gets +1 <LORE> this turn.',
            when: {
                onPutCardUnder: (event, context) =>
                    event.card.controller === context.source.controller &&
                    (event.card.isCharacter() || event.card.isLocation())
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0
                })
            })
        });
    }
}
