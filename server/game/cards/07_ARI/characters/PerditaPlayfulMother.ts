import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, Subtype } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PerditaPlayfulMother extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_ARI',
            internalName: 'perdita_playful mother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WHO\'S NEXT?] Whenever this character quests, you pay 2 less for the next Puppy character you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 2 less for the next Puppy character',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    match: (card) => card.hasSomeSubtype(Subtype.Puppy),
                    limit: AbilityLimit.perRound(1),
                    amount: 2
                })
            })
        });
        registrar.addConstantAbility({
            title: '[DON\'T BE AFRAID] Your Puppy characters gain Ward.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Puppy),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
        });
    }
}
