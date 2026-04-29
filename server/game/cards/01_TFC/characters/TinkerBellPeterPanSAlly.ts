import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) LOYAL AND DEVOTED Your characters named Peter Pan gain Challenger +1. (They get +1 while challenging.)

export default class TinkerBellPeterPanSAlly extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_TFC',
            internalName: 'tinker bell_peter pan\'s ally',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LOYAL AND DEVOTED] Your characters named Peter Pan gain Challenger +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.hasName('Peter Pan') &&
                card.controller === context.source.controller,
            targetZoneFilter: ZoneName.Character,
            targetCardTypeFilter: CardType.Character,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 }),
        });
    }
}
