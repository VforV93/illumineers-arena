import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MittensSassyStreetCat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '9_ARI',
            internalName: 'mittens_sassy street cat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NO THANKS NECESSARY] Once during your turn, whenever a card is put into your inkwell, your other characters with Bodyguard get +1 <LORE> this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters().filter((c) => c !== context.source && c.hasSomeKeyword(KeywordName.Bodyguard)),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });
    }
}
