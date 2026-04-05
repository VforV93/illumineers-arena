import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { InkColor } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseAmethystChampion extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '35_WHI',
            internalName: 'minnie mouse_amethyst champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MYSTICAL BALANCE] Whenever one of your other Amethyst characters is banished in a challenge, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.card.inkColors.includes(InkColor.Amethyst)
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
