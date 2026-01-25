import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import AbilityHelper from '../../../AbilityHelper';
import { KeywordName } from '../../../core/Constants';

export default class SnowFort extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '98_WSP',
            internalName: 'snow fort',
        };
    }


    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[THE HIGH GROUND] Your characters get +1 <STRENGTH>.',
            matchTarget: (card, context) => card.owner === context.source.owner && card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addConstantAbility({
            title: '[BARRICADE] During opponents\' turns, your characters gain Resist +1.',
            condition: (context) => context.source.owner.opponent === context.game.actionPhaseActivePlayer,
            matchTarget: (card, context) => card.owner === context.source.owner && card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
        });
    }
}