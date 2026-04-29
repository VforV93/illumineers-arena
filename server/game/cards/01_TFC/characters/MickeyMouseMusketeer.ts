import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) ALL FOR ONE Your other Musketeer characters get +1.

export default class MickeyMouseMusketeer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '186_TFC',
            internalName: 'mickey mouse_musketeer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ALL FOR ONE] Your other Musketeer characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Musketeer),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
