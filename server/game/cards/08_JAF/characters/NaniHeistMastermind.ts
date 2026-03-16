import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STICK TO THE PLAN — Another chosen character gains Resist +2 this turn. IT'S UP TO YOU, LILO Your characters named Lilo gain Support.
export default class NaniHeistMastermind extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '165_JAF',
            internalName: 'nani_heist mastermind',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[STICK TO THE PLAN] <EXERT> — Another chosen character gains Resist +2 this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                }),
            },
        });
        registrar.addConstantAbility({
            title: '[IT\'S UP TO YOU, LILO] Your characters named Lilo gain Support.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.title.toLowerCase() === 'lilo',
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support }),
        });
    }
}
