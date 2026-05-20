import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class CaptainHookThePirateKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_JAF',
            internalName: 'captain hook_the pirate king',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GIVE \'EM ALL YOU GOT!] Once during your turn, whenever an opposing character is damaged, your Pirate characters get +2 <STRENGTH> and gain Resist +2 this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onDamageDealt: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card?.owner === context.player.opponent &&
                    event.card?.isCharacter() &&
                    event.amount > 0
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate)
                }),
                effect: [
                    AbilityHelper.ongoingEffects.modifyStats({
                        strength: 2,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    }),
                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
                ]
            }))
        });
    }
}
