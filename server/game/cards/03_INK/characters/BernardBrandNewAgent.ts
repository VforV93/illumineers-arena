import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'LL CHECK IT OUT At the end of your turn, if this character is exerted, you may ready another chosen character of yours.
// flavor_text: You stay there. I'll look for scattered lore.

export default class BernardBrandNewAgent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_INK',
            internalName: 'bernard_brand-new agent',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I\'LL CHECK IT OUT] At the end of your turn, if this character is exerted, you may ready another chosen character of yours.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.controller &&
                    context.source.exerted,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) =>
                    card.controller === context.source.controller &&
                    card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.target })),
            },
        });
    }
}
