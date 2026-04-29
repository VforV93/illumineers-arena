import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BATTLE OF WITS Whenever one of your other characters is returned to your hand from play, this character gets +1 this turn.
// flavor_text: Oh, blast it all—I can't make up my mind.

export default class MerlinShapeshifter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_ROF',
            internalName: 'merlin_shapeshifter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BATTLE OF WITS] Whenever one of your other characters is returned to your hand from play, this character gets +1 <STRENGTH> this turn.',
            when: {
                [EventName.OnCardMoved]: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.destination === ZoneName.Hand &&
                    event.originalZone === ZoneName.Character
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            }))
        });
    }
}
